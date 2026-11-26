import { requireRole } from "@/lib/auth";
import { getTransactionHistory, TRANSACTION_HISTORY_START_DATE } from "@/lib/payments";
import type { TransactionStatus } from "@/lib/types";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { Table, TableWrap, Th, Td, Tr, Pagination } from "@/components/ui/table";
import { Badge, PaymentStatusBadge } from "@/components/ui/badge";
import { KpiCard, EmptyState } from "@/components/ui/feedback";
import { CopyPaymentLinkButton } from "@/components/payments/copy-payment-link-button";
import { DeletePaymentButton } from "@/components/payments/delete-payment-button";
import {
  Search,
  IndianRupee,
  Clock,
  CheckCircle2,
  Receipt,
  Download,
  RefreshCw,
  Calendar,
  Ban,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{
    q?: string;
    status?: string;
    from?: string;
    to?: string;
    page?: string;
  }>;
}

function formatIstDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function FinanceTransactionsPage({ searchParams }: Props) {
  const session = await requireRole(["finance", "super_admin", "hr", "sales"]);
  const params = await searchParams;

  const page = Number(params.page) || 1;
  const pageSize = 15;

  const fromDate = params.from || TRANSACTION_HISTORY_START_DATE;
  const toDate = params.to || undefined;
  const statusFilter: TransactionStatus | undefined =
    params.status === "Done" || params.status === "Pending" || params.status === "Failed"
      ? params.status
      : undefined;

  const isSalesOnly = session.profile.role === "sales";
  const canDeletePending =
    session.profile.role === "finance" || session.profile.role === "super_admin";
  const history = await getTransactionHistory({
    salespersonId: isSalesOnly ? session.profile.id : undefined,
    fromDate,
    toDate,
    status: statusFilter,
    search: params.q,
    includeRazorpay: !isSalesOnly,
  });

  const total = history.transactions.length;
  const fromIdx = (page - 1) * pageSize;
  const toIdx = fromIdx + pageSize;
  const pagedRecords = history.transactions.slice(fromIdx, toIdx);

  const csvQuery = new URLSearchParams();
  csvQuery.set("format", "csv");
  csvQuery.set("from", fromDate);
  if (toDate) csvQuery.set("to", toDate);
  if (statusFilter) csvQuery.set("status", statusFilter);
  if (params.q) csvQuery.set("q", params.q);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transaction History"
        description="Live payment ledger synchronized from Monday, 23 November 2026 onwards across Portal & Razorpay"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/finance/transactions?from=${encodeURIComponent(fromDate)}${toDate ? `&to=${encodeURIComponent(toDate)}` : ""}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition"
            >
              <RefreshCw className="size-3.5" /> Refresh Ledger
            </Link>
            <a
              href={`/api/payments/history?${csvQuery.toString()}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#185fa5] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#185fa5]/90 transition"
            >
              <Download className="size-3.5" /> Export CSV
            </a>
          </div>
        }
      />

      {/* Active Date Cutoff Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <Calendar className="size-4 text-[#185fa5]" />
          <span>
            Showing transactions from{" "}
            <strong className="font-semibold text-slate-900">
              {fromDate === TRANSACTION_HISTORY_START_DATE ? "Monday, 23/11/2026" : fromDate}
            </strong>
            {toDate ? (
              <>
                {" "}
                to <strong className="font-semibold text-slate-900">{toDate}</strong>
              </>
            ) : (
              " to present"
            )}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={history.razorpaySynced ? "success" : "neutral"}>
            {history.razorpaySynced ? "Razorpay Live Connected" : "Portal Ledger Active"}
          </Badge>
          {fromDate !== TRANSACTION_HISTORY_START_DATE && (
            <Link
              href="/finance/transactions"
              className="font-semibold text-[#185fa5] hover:underline"
            >
              Reset to 23/11/2026
            </Link>
          )}
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <KpiCard
          label="Total Collected"
          value={`₹${history.summary.totalCollected.toLocaleString("en-IN")}`}
          hint={`${history.summary.countDone} settled transaction${history.summary.countDone === 1 ? "" : "s"}`}
          icon={<IndianRupee className="size-4" />}
        />
        <KpiCard
          label="Pending Collections"
          value={`₹${history.summary.totalPending.toLocaleString("en-IN")}`}
          hint={`${history.summary.countPending} pending link${history.summary.countPending === 1 ? "" : "s"}`}
          icon={<Clock className="size-4" />}
        />
        <KpiCard
          label="Successful Payments"
          value={history.summary.countDone}
          hint="Verified & captured since 23/11/26"
          icon={<CheckCircle2 className="size-4" />}
        />
        <KpiCard
          label="Total Transactions"
          value={history.summary.totalCount}
          hint="All records in selected period"
          icon={<Receipt className="size-4" />}
        />
      </div>

      {/* Filter Bar */}
      <Card>
        <CardBody className="p-4">
          <form method="GET" className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-4 relative">
              <Search className="pointer-events-none absolute left-3 top-3 size-4 text-slate-400" />
              <input
                type="text"
                name="q"
                defaultValue={params.q || ""}
                placeholder="Search client, business, Razorpay ID, VPA..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#185fa5] focus:outline-hidden focus:ring-1 focus:ring-[#185fa5]"
              />
            </div>

            <div className="md:col-span-2">
              <select
                name="status"
                defaultValue={params.status || ""}
                className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:border-[#185fa5] focus:outline-hidden focus:ring-1 focus:ring-[#185fa5]"
              >
                <option value="">All Statuses</option>
                <option value="Done">Done (Paid)</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <input
                type="date"
                name="from"
                defaultValue={fromDate}
                title="From Date (defaults to Monday 23/11/2026)"
                className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:border-[#185fa5] focus:outline-hidden focus:ring-1 focus:ring-[#185fa5]"
              />
            </div>

            <div className="md:col-span-2">
              <input
                type="date"
                name="to"
                defaultValue={toDate || ""}
                title="To Date"
                className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:border-[#185fa5] focus:outline-hidden focus:ring-1 focus:ring-[#185fa5]"
              />
            </div>

            <div className="md:col-span-2 flex items-center gap-2">
              <button
                type="submit"
                className="w-full rounded-xl bg-[#185fa5] py-2 px-3 text-xs font-semibold text-white shadow-xs hover:bg-[#185fa5]/90 transition"
              >
                Apply Filter
              </button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Transactions Table */}
      <Card>
        <TableWrap>
          <Table>
            <thead>
              <Tr>
                <Th>Date & Time (IST)</Th>
                <Th>Transaction / Razorpay ID</Th>
                <Th>Client & Business</Th>
                <Th>Contact</Th>
                <Th>Method</Th>
                <Th>Amount</Th>
                <Th>Status</Th>
                <Th>Salesperson</Th>
                <Th className="text-right">Action</Th>
              </Tr>
            </thead>
            <tbody>
              {pagedRecords.length === 0 ? (
                <Tr>
                  <Td colSpan={9} className="py-12">
                    <EmptyState
                      title="No transactions recorded since Monday, 23/11/2026"
                      description="New client payments and Razorpay transactions from 23 November 2026 onwards will automatically appear here."
                    />
                  </Td>
                </Tr>
              ) : (
                pagedRecords.map((txn) => (
                  <Tr key={txn.razorpay_payment_id || txn.id}>
                    <Td className="whitespace-nowrap text-xs text-slate-700">
                      <div className="font-medium text-slate-900">
                        {formatIstDateTime(txn.paid_at || txn.created_at)}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {txn.paid_at ? "Paid timestamp" : "Created timestamp"}
                      </div>
                    </Td>

                    <Td className="font-mono text-xs text-slate-700">
                      {txn.razorpay_payment_id ? (
                        <div>
                          <span className="font-semibold text-slate-900">
                            {txn.razorpay_payment_id}
                          </span>
                          <div className="text-[10px] text-slate-400">{txn.source}</div>
                        </div>
                      ) : (
                        <div>
                          <span className="text-slate-500">#{txn.id.slice(0, 8)}</span>
                          <div className="text-[10px] text-slate-400">Awaiting Payment</div>
                        </div>
                      )}
                    </Td>

                    <Td>
                      <div className="font-semibold text-slate-900">
                        {txn.client_name || (
                          <span className="italic font-normal text-slate-400">
                            Pending client entry
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        {txn.business_name || txn.description || "—"}
                      </div>
                    </Td>

                    <Td className="text-xs text-slate-600">
                      <div>{txn.phone || "—"}</div>
                      {txn.email && <div className="text-[11px] text-slate-400">{txn.email}</div>}
                    </Td>

                    <Td className="text-xs text-slate-600">
                      <div className="font-medium text-slate-800">{txn.method || "LINK"}</div>
                      {txn.vpa && <div className="text-[11px] text-slate-400">{txn.vpa}</div>}
                    </Td>

                    <Td>
                      <span className="inline-flex items-center font-bold text-slate-900">
                        ₹{txn.amount.toLocaleString("en-IN")}
                      </span>
                    </Td>

                    <Td>
                      {txn.status === "Failed" ? (
                        <Badge tone="danger" icon={<Ban aria-hidden />}>
                          Failed
                        </Badge>
                      ) : (
                        <PaymentStatusBadge status={txn.status} />
                      )}
                    </Td>

                    <Td className="text-xs text-slate-700">
                      {txn.salesperson_name || "Direct / Admin"}
                    </Td>

                    <Td className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {txn.link_token || txn.source !== "Razorpay" ? (
                          <CopyPaymentLinkButton paymentId={txn.link_token || txn.id} />
                        ) : (
                          <span className="text-xs text-slate-400">Synced</span>
                        )}
                        {canDeletePending &&
                          txn.status === "Pending" &&
                          txn.source !== "Razorpay" && (
                            <DeletePaymentButton
                              paymentId={txn.id}
                              amount={txn.amount}
                              clientName={txn.client_name}
                            />
                          )}
                      </div>
                    </Td>
                  </Tr>
                ))
              )}
            </tbody>
          </Table>
        </TableWrap>

        {total > pageSize && (
          <div className="border-t border-slate-100 p-4">
            <Pagination
              page={page}
              pageSize={pageSize}
              total={total}
              base="/finance/transactions"
              params={{
                q: params.q,
                status: params.status,
                from: fromDate,
                to: toDate,
              }}
            />
          </div>
        )}
      </Card>
    </div>
  );
}
