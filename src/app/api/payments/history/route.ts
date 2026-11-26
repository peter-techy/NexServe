import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { getTransactionHistory, TRANSACTION_HISTORY_START_DATE } from "@/lib/payments";
import type { TransactionStatus } from "@/lib/types";

function csvEscape(val: unknown): string {
  if (val === null || val === undefined) return "";
  const str = String(val);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session || !session.profile.is_active) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const allowedRoles = ["sales", "finance", "hr", "super_admin"];
  if (!allowedRoles.includes(session.profile.role)) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");
  const status: TransactionStatus | undefined =
    statusParam === "Done" || statusParam === "Pending" || statusParam === "Failed"
      ? statusParam
      : undefined;
  const search = searchParams.get("q") || undefined;
  const fromDate = searchParams.get("from") || TRANSACTION_HISTORY_START_DATE;
  const toDate = searchParams.get("to") || undefined;
  const format = (searchParams.get("format") || "json").toLowerCase();

  const salespersonId =
    session.profile.role === "sales" ? session.profile.id : undefined;

  const { transactions, razorpaySynced, razorpayError, summary } =
    await getTransactionHistory({
      salespersonId,
      status,
      search,
      fromDate,
      toDate,
      includeRazorpay: session.profile.role !== "sales",
    });

  if (format === "csv") {
    const headers = [
      "Payment ID",
      "Razorpay Payment ID",
      "Client Name",
      "Business Name",
      "Phone",
      "Email",
      "Location",
      "Deadline",
      "Method",
      "VPA",
      "Amount (INR)",
      "Status",
      "Source",
      "Paid At",
      "Salesperson",
      "Created At",
    ];

    const lines = [
      headers.map(csvEscape).join(","),
      ...transactions.map((t) =>
        [
          t.id,
          t.razorpay_payment_id || "",
          t.client_name || "",
          t.business_name || "",
          t.phone || "",
          t.email || "",
          t.location || "",
          t.deadline || "",
          t.method || "",
          t.vpa || "",
          t.amount,
          t.status,
          t.source,
          t.paid_at || "",
          t.salesperson_name || "",
          t.created_at,
        ]
          .map(csvEscape)
          .join(",")
      ),
    ];

    const today = new Date().toISOString().slice(0, 10);
    return new NextResponse(lines.join("\r\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="nexserve-transactions-${fromDate}-to-${today}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json(
    {
      ok: true,
      fromDate,
      toDate: toDate || null,
      razorpaySynced,
      razorpayError: razorpayError || null,
      summary: {
        totalCollected: summary.totalCollected,
        totalPending: summary.totalPending,
        totalFailed: summary.totalFailed,
        countDone: summary.countDone,
        countPending: summary.countPending,
        countFailed: summary.countFailed,
        totalRecords: summary.totalCount,
      },
      payments: transactions,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
