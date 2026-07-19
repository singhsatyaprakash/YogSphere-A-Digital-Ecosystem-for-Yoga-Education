"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TicketPercent, Plus, Trash2 } from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Select, Field } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Badge";
import { TableWrap, Table, Th, Td } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { formatUSD, formatDate } from "@/lib/utils";
import type { AdminCoupon } from "@/lib/serializers";

type CourseOption = { id: string; title: string };

function couponStatus(c: AdminCoupon): {
  label: string;
  tone: "green" | "amber" | "red" | "gray";
} {
  if (!c.isActive) return { label: "Inactive", tone: "gray" };
  if (c.expiresAt && new Date(c.expiresAt).getTime() < Date.now())
    return { label: "Expired", tone: "red" };
  if (c.maxRedemptions != null && c.timesRedeemed >= c.maxRedemptions)
    return { label: "Used up", tone: "amber" };
  return { label: "Active", tone: "green" };
}

export function CouponsView({
  coupons,
  courseOptions,
}: {
  coupons: AdminCoupon[];
  courseOptions: CourseOption[];
}) {
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<
    "percent" | "fixed" | "full"
  >("percent");
  const [discountValue, setDiscountValue] = useState("");
  const [courseIds, setCourseIds] = useState<string[]>([]);
  const [maxRedemptions, setMaxRedemptions] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const courseTitle = (id: string) =>
    courseOptions.find((c) => c.id === id)?.title ?? "1 course";

  function toggleCourse(id: string) {
    setCourseIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    // "full" is a 100% (free) coupon — no value to enter; store 100.
    const isFull = discountType === "full";
    const value = isFull ? 100 : Number(discountValue);
    if (!isFull && (!Number.isFinite(value) || value <= 0)) {
      toast("Enter a discount value", "error");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          discountType,
          discountValue: value,
          courseIds,
          maxRedemptions: maxRedemptions ? Number(maxRedemptions) : undefined,
          expiresAt: expiresAt || undefined,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Could not create coupon", "error");
        return;
      }
      toast("Coupon created");
      setCode("");
      setDiscountValue("");
      setCourseIds([]);
      setMaxRedemptions("");
      setExpiresAt("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleToggle(c: AdminCoupon) {
    const res = await fetch(`/api/admin/coupons/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    if (res.ok) {
      toast(c.isActive ? "Coupon deactivated" : "Coupon activated");
      router.refresh();
    } else {
      toast("Update failed", "error");
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this coupon?")) return;
    const res = await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Coupon deleted");
      router.refresh();
    } else {
      toast("Delete failed", "error");
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      {/* Create */}
      <Card className="self-start">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TicketPercent size={16} className="text-plum" /> New Coupon
          </CardTitle>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleCreate} className="space-y-4">
            <Field label="Code" htmlFor="coupon-code">
              <Input
                id="coupon-code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                required
                placeholder="e.g. LAUNCH20"
                className="uppercase"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Type" htmlFor="coupon-type">
                <Select
                  id="coupon-type"
                  value={discountType}
                  onChange={(e) =>
                    setDiscountType(
                      e.target.value as "percent" | "fixed" | "full"
                    )
                  }
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="fixed">Fixed ($)</option>
                  <option value="full">Free (100% off)</option>
                </Select>
              </Field>
              {discountType === "full" ? (
                <Field label="Discount">
                  <div className="flex h-full items-center rounded-[9px] border border-sand bg-navy-soft/40 px-3.5 text-[13px] font-medium text-ink-soft">
                    Full price — free
                  </div>
                </Field>
              ) : (
                <Field
                  label={
                    discountType === "percent" ? "Percent off" : "Amount off ($)"
                  }
                  htmlFor="coupon-value"
                >
                  <Input
                    id="coupon-value"
                    type="number"
                    min={1}
                    max={discountType === "percent" ? 99 : undefined}
                    step={discountType === "percent" ? 1 : 0.01}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    required
                    placeholder={discountType === "percent" ? "20" : "50"}
                  />
                </Field>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Max redemptions" htmlFor="coupon-max">
                <Input
                  id="coupon-max"
                  type="number"
                  min={1}
                  value={maxRedemptions}
                  onChange={(e) => setMaxRedemptions(e.target.value)}
                  placeholder="Unlimited"
                />
              </Field>
              <Field label="Expires on" htmlFor="coupon-expiry">
                <Input
                  id="coupon-expiry"
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                />
              </Field>
            </div>
            <Field label="Applies to">
              <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-[9px] border border-sand bg-[#fdfcfa] p-3">
                <p className="mb-1 text-[11.5px] text-ink-muted">
                  Leave all unchecked to apply to every course.
                </p>
                {courseOptions.length === 0 ? (
                  <p className="text-[12.5px] text-ink-muted">No courses yet.</p>
                ) : (
                  courseOptions.map((c) => (
                    <label
                      key={c.id}
                      className="flex items-center gap-2 text-[12.5px] font-medium text-ink-soft"
                    >
                      <input
                        type="checkbox"
                        checked={courseIds.includes(c.id)}
                        onChange={() => toggleCourse(c.id)}
                        className="size-3.5 accent-plum"
                      />
                      {c.title}
                    </label>
                  ))
                )}
              </div>
            </Field>
            <Button type="submit" disabled={busy} className="w-full">
              <Plus size={15} /> {busy ? "Creating…" : "Create Coupon"}
            </Button>
          </form>
        </CardBody>
      </Card>

      {/* List */}
      <Card>
        <CardHeader>
          <CardTitle>Coupons</CardTitle>
        </CardHeader>
        <CardBody>
          {coupons.length === 0 ? (
            <p className="text-[13px] text-ink-muted">No coupons yet.</p>
          ) : (
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <Th>Code</Th>
                    <Th>Discount</Th>
                    <Th>Applies to</Th>
                    <Th>Used</Th>
                    <Th>Expires</Th>
                    <Th>Status</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((c) => {
                    const status = couponStatus(c);
                    return (
                      <tr key={c.id}>
                        <Td className="font-bold text-navy">{c.code}</Td>
                        <Td>
                          {c.discountType === "full"
                            ? "Free"
                            : c.discountType === "percent"
                              ? `${c.discountValue}%`
                              : formatUSD(c.discountValue)}
                        </Td>
                        <Td className="max-w-[220px] truncate whitespace-normal text-ink-soft">
                          {c.courseIds.length === 0
                            ? "All courses"
                            : c.courseIds.length === 1
                              ? courseTitle(c.courseIds[0])
                              : `${c.courseIds.length} courses`}
                        </Td>
                        <Td className="text-ink-soft">
                          {c.timesRedeemed}
                          {c.maxRedemptions != null
                            ? ` / ${c.maxRedemptions}`
                            : ""}
                        </Td>
                        <Td className="text-ink-soft">
                          {c.expiresAt ? formatDate(c.expiresAt) : "—"}
                        </Td>
                        <Td>
                          <Pill tone={status.tone}>{status.label}</Pill>
                        </Td>
                        <Td className="text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggle(c)}
                              className="cursor-pointer rounded px-2 py-1 text-[11.5px] font-semibold text-plum-dark transition-colors hover:bg-plum-soft"
                            >
                              {c.isActive ? "Deactivate" : "Activate"}
                            </button>
                            <button
                              type="button"
                              aria-label="Delete coupon"
                              onClick={() => handleDelete(c.id)}
                              className="cursor-pointer rounded p-1.5 text-ink-muted transition-colors hover:text-red-600"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </TableWrap>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
