import { requireRole } from "@/lib/auth";
import { listClientPayments, TRANSACTION_HISTORY_START_DATE } from "@/lib/payments";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { Table, TableWrap, Th, Td, Tr, Pagination } from "@/components/ui/table";
import { PaymentStatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { CopyPaymentLinkButton } from "@/components/payments/copy-payment-link-button";
import { DeletePaymentButton } from "@/components/payments/delete-payment-button";
import { Search, IndianRupee, User, Filter, FileSpreadsheet, Download } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{
    q?: string;
    status?: string;
    from?: string;
    page?: string;
  }>;
}

export default async function FinanceClientsPage({ searchParams }: Props) {
  await requireRole(["finance", "super_admin"]);
  const params = await searchParams;

  const page = Number(params.page) || 1;
  const pageSize = 15;
  const fromDate = params.from || TRANSACTION_HISTORY_START_DATE;

  const payments = await listClientPayments({
    status: (params.status === "Done" || params.status === "Pending") ? params.status : undefined,
    search: params.q,
    fromDate,
  });

  const total = payments.length;
  const from = (page - 1) * pageSize;
  const to = from + pageSize;
  const pagedRecords = payments.slice(from, to);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Client Accounts & Receivables"
        description="Unified finance directory of all client payments, onboarding records, and closing salespersons (from Mon 23/11/2026)"
        actions={
          <a
            href={`/api/payments/history?format=csv&from=${encodeURIComponent(fromDate)}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition"
          >
            <Download className="size-3.5" /> Export Payment History (CSV)
          </a>
        }
      />

      {/* Filter / Search Bar */}
      <Card>
        <CardBody className="p-4">
          <form method="GET" className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-6 relative">
              <Search className="pointer-events-none absolute left-3 top-3 size-4 text-slate-400" />
              <input
                type="text"
                name="q"
                defaultValue={params.q || ""}
                placeholder="Search by client name, business name, phone, or salesperson..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#185fa5] focus:outline-hidden focus:ring-1 focus:ring-[#185fa5]"
              />
            </div>

            <div className="md:col-span-3">
              <select
                name="status"
                defaultValue={params.status || ""}
                className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:border-[#185fa5] focus:outline-hidden focus:ring-1 focus:ring-[#185fa5]"
              >
                <option value="">All Statuses</option>
                <option value="Done">Done (Paid)</option>
                <option value="Pending">Pending</option>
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

            <div className="md:col-span-1 flex items-center justify-end">
              <button
                type="submit"
                className="w-full rounded-xl bg-[#185fa5] py-2 px-3 text-xs font-semibold text-white shadow-xs hover:bg-[#185fa5]/90 transition"
              >
                Filter
              </button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Table with EXACT Finance Portal Columns */}
      <Card>
        <TableWrap>
          <Table>
            <thead>
              <Tr>
                <Th>Name of the Client</Th>
                <Th>Business Name</Th>
                <Th>Phone Number</Th>
                <Th>Location</Th>
                <Th>Deadline</Th>
                <Th>Amount</Th>
                <Th>Status (Done / Pending)</Th>
                <Th>Sales Person's Name</Th>
                <Th className="text-right">Action</Th>
              </Tr>
            </thead>
            <tbody>
              {pagedRecords.length === 0 ? (
                <Tr>
                  <Td colSpan={9} className="py-12">
                    <EmptyState
                      title="No client payment records found"
                      description="Records generated by the sales team will appear here automatically."
                    />
                  </Td>
                </Tr>
              ) : (
                pagedRecords.map((item) => (
                  <Tr key={item.id}>
                    {/* 1. Name of the Client */}
                    <Td className="font-medium text-[#142f4c]">
                      {item.client_name ? (
                        item.client_name
                      ) : (
                        <span className="italic text-slate-400 text-xs">
                          Awaiting client details
                        </span>
                      )}
                    </Td>

                    {/* 2. Business Name */}
                    <Td className="text-slate-700">
                      {item.business_name || <span className="text-slate-400">-</span>}
                    </Td>

                    {/* 3. Phone Number */}
                    <Td className="text-slate-700 font-mono text-xs">
                      {item.phone || <span className="text-slate-400 font-sans">-</span>}
                    </Td>

                    {/* 4. Location */}
                    <Td className="text-slate-700">
                      {item.location || <span className="text-slate-400">-</span>}
                    </Td>

                    {/* 5. Deadline */}
                    <Td className="text-slate-700 text-xs">
                      {item.deadline ? (
                        new Date(item.deadline).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </Td>

                    {/* 6. Amount */}
                    <Td className="font-extrabold text-[#142f4c]">
                      ₹{item.amount.toLocaleString("en-IN")}
                    </Td>

                    {/* 7. Status (Done / Pending) + Payment Ref & Date */}
                    <Td>
                      <div className="flex flex-col gap-1">
                        <div>
                          <PaymentStatusBadge status={item.status} />
                        </div>
                        {item.razorpay_payment_id && (
                          <span className="font-mono text-[10px] text-slate-500">
                            {item.razorpay_payment_id}
                          </span>
                        )}
                        {item.paid_at && (
                          <span className="text-[10px] text-slate-400">
                            {new Date(item.paid_at).toLocaleString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        )}
                      </div>
                    </Td>

                    {/* 8. Sales Person's Name */}
                    <Td className="text-xs font-medium text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <User className="size-3 text-[#185fa5]" />
                        <span>{item.salesperson_name || "Sales Representative"}</span>
                      </div>
                    </Td>

                    {/* Actions */}
                    <Td className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <CopyPaymentLinkButton paymentId={item.id} />
                        {item.status === "Pending" && (
                          <DeletePaymentButton
                            paymentId={item.id}
                            amount={item.amount}
                            clientName={item.client_name}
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
              base="/finance/clients"
              params={params}
            />
          </div>
        )}
      </Card>
    </div>
  );
}
