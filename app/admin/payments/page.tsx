import { CreditCard, DollarSign, RotateCcw, Clock } from "lucide-react";
import { dbConnect } from "@/lib/db";
import { Purchase } from "@/models/Purchase";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { avatarSrc } from "@/lib/avatar";
import { Badge, Pill } from "@/components/ui/Badge";
import { TableWrap, Table, Th, Td } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatUSD, formatINR, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUS_TONE = {
  completed: "green",
  created: "amber",
  failed: "red",
  refunded: "blue",
} as const;

const STATUS_LABEL = {
  completed: "Paid",
  created: "Pending",
  failed: "Failed",
  refunded: "Refunded",
} as const;

const METHOD_TONE = {
  paypal: "blue",
  razorpay: "plum",
  manual: "gray",
} as const;

const METHOD_LABEL = {
  paypal: "PayPal",
  razorpay: "Razorpay",
  manual: "Manual",
} as const;

export default async function AdminPaymentsPage() {
  await dbConnect();

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [agg, purchases] = await Promise.all([
    Purchase.aggregate([
      {
        $group: {
          _id: "$status",
          usd: { $sum: "$amountUSD" },
          count: { $sum: 1 },
          thisMonth: {
            $sum: {
              $cond: [{ $gte: ["$createdAt", monthStart] }, "$amountUSD", 0],
            },
          },
        },
      },
    ]),
    Purchase.find()
      .sort({ createdAt: -1 })
      .limit(200)
      .populate("userId", "name email avatarUrl")
      .populate("courseId", "title"),
  ]);

  const completed = agg.find((a) => a._id === "completed");
  const pending = agg.find((a) => a._id === "created");
  const refunded = agg.find((a) => a._id === "refunded");

  const kpis = [
    {
      label: "Revenue This Month",
      value: formatUSD(completed?.thisMonth ?? 0),
      icon: <DollarSign size={16} />,
      bg: "bg-wa-green-soft text-wa-green-dark",
    },
    {
      label: "Pending Checkouts",
      value: String(pending?.count ?? 0),
      icon: <Clock size={16} />,
      bg: "bg-[#fdf1dd] text-[#b07a1e]",
    },
    {
      label: "Refunded",
      value: String(refunded?.count ?? 0),
      icon: <RotateCcw size={16} />,
      bg: "bg-[#fbe7e6] text-[#b0413e]",
    },
  ];

  return (
    <div>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {kpis.map((k) => (
          <Card key={k.label} className="p-4">
            <span
              className={`mb-2.5 flex size-8 items-center justify-center rounded-[9px] ${k.bg}`}
            >
              {k.icon}
            </span>
            <p className="text-[19px] font-bold leading-tight text-navy">
              {k.value}
            </p>
            <p className="text-[11.5px] text-ink-muted">{k.label}</p>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Transactions</CardTitle>
        </CardHeader>
        <CardBody>
          {purchases.length === 0 ? (
            <EmptyState
              icon={<CreditCard size={28} />}
              title="No transactions yet"
              description="Purchases will appear here."
              className="border-0"
            />
          ) : (
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <Th>Student</Th>
                    <Th>Course</Th>
                    <Th>Amount</Th>
                    <Th>Method</Th>
                    <Th>Status</Th>
                    <Th>Date</Th>
                  </tr>
                </thead>
                <tbody>
                  {purchases.map((p) => (
                    <tr key={String(p._id)}>
                      <Td>
                        <span className="flex items-center gap-2.5">
                          <Avatar
                            name={p.userId?.name ?? "?"}
                            src={avatarSrc(
                              String(p.userId?._id ?? ""),
                              p.userId?.avatarUrl
                            )}
                            size="sm"
                            tone="soft"
                          />
                          <span>
                            <span className="block text-[13px] font-semibold text-navy">
                              {p.userId?.name ?? "Deleted user"}
                            </span>
                            <span className="text-[11.5px] text-ink-muted">
                              {p.payerEmail ?? p.userId?.email ?? ""}
                            </span>
                          </span>
                        </span>
                      </Td>
                      <Td className="text-[13px]">
                        {p.courseId?.title ?? "Deleted course"}
                      </Td>
                      <Td className="font-semibold text-navy">
                        {formatUSD(p.amountUSD)}
                        {p.amountINR ? (
                          <span className="block text-[11.5px] font-normal text-ink-muted">
                            {formatINR(p.amountINR)} charged
                          </span>
                        ) : null}
                      </Td>
                      <Td>
                        <Badge
                          tone={
                            METHOD_TONE[
                              p.method as keyof typeof METHOD_TONE
                            ] ?? "gray"
                          }
                        >
                          {METHOD_LABEL[
                            p.method as keyof typeof METHOD_LABEL
                          ] ?? p.method}
                        </Badge>
                      </Td>
                      <Td>
                        <Pill
                          tone={
                            STATUS_TONE[p.status as keyof typeof STATUS_TONE] ??
                            "gray"
                          }
                        >
                          {STATUS_LABEL[
                            p.status as keyof typeof STATUS_LABEL
                          ] ?? p.status}
                        </Pill>
                      </Td>
                      <Td className="text-[12.5px] text-ink-muted">
                        {formatDate(p.createdAt)}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </TableWrap>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
