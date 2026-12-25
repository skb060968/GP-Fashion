"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Copy, Download, ExternalLink, Mail, MessageCircle, Phone, Ruler } from "lucide-react"
import { formatRupees, formatRupeesExact } from "@/lib/money"
import { business, gstinIsPlaceholder } from "@/lib/data/business"
import { placeOfSupplyLabel } from "@/lib/gst/states"
import { adminStatusLabel, paymentLabel } from "@/lib/orders/labels"
import { allowedTransitions, type Transition } from "@/lib/orders/transitions"
import StatusBadge from "@/components/StatusBadge"
import { AdminPageHeader } from "@/components/admin/AdminShell"
import { Alert, Card, Skeleton, btn, input } from "@/components/admin/ui"
import StatusChangeDialog, { type CreditTarget } from "@/components/admin/StatusChangeDialog"
import { creditNoteDeadline, creditNoteSlug, remainingQuantities } from "@/lib/gst/creditNote"
import { describeReturn } from "@/lib/orders/returns"
import { adminFetch } from "@/lib/admin/fetch"
import MeasurementsPanel from "@/components/admin/MeasurementsPanel"
import { isSnapshot, itemSizeLabel } from "@/lib/measurements/fields"
import { measureAppPayload } from "@/lib/measurements/measureApp"
import { categoryOf } from "@/lib/data/categories"
import ChallansPanel, { type AdminChallan } from "@/components/admin/ChallansPanel"
import CostsPanel from "@/components/admin/CostsPanel"
import type { AdminPurchase } from "@/components/admin/PurchaseDialog"
import { piecesWithoutChallan, shippingBlock, shippingBlockMessage, withoutChallanNote } from "@/lib/jobwork/challan"
import { challanItems } from "@/lib/jobwork/items"

type Order = {
  orderCode: string
  amount: number
  discount: number
  couponCode: string | null
  subtotal: number
  taxableValue: number
  cgst: number
  sgst: number
  igst: number
  placeOfSupply: string
  buyerGstin: string | null
  buyerName: string | null
  invoiceNumber: string | null
  invoiceDate: string | null
  paymentMethod: string
  paymentReference: string | null
  status: string
  notes: string | null
  createdAt: string
  updatedAt: string
  razorpayPaymentId: string | null
  razorpayOrderId: string | null
  address: {
    fullName: string
    phone: string
    email: string | null
    addressLine1: string
    addressLine2: string | null
    city: string
    state: string
    pincode: string
  } | null
  billingAddress: {
    fullName: string
    addressLine1: string
    addressLine2: string | null
    city: string
    state: string
    pincode: string
  } | null
  items: {
    id: string
    name: string
    slug: string
    size: string
    color: string | null
    price: number
    quantity: number
    coverThumbnail: string
    pattern: unknown
    measurements: unknown
    measurementsConfirmedAt: string | null
    measurementsConfirmNote: string | null
    taxableValue: number
    taxAmount: number
  }[]
  history: { id: string; status: string; changedAt: string; note: string | null }[]
  creditNotes: { number: string; date: string; amount: number; reason: string; items: { orderItemId: string; quantity: number }[] }[]
  returnRequests: { id: string; createdAt: string; reason: string; resolution: string; note: string | null; items: unknown }[]
  challans: AdminChallan[]
  purchases: AdminPurchase[]
}

const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })

const intentClass: Record<Transition["intent"], string> = {
  primary: btn.primary,
  secondary: btn.secondary,
  danger: `${btn.secondary} !text-red-700 hover:!bg-red-50`,
}

export default function AdminOrderDetailClient() {
  const params = useParams()
  const orderCode = typeof params?.orderId === "string" ? params.orderId : ""

  const [order, setOrder] = useState<Order | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [flash, setFlash] = useState<{ tone: "success" | "error"; text: string } | null>(null)

  const [pending, setPending] = useState<Transition | null>(null)

  const [notes, setNotes] = useState("")
  const [notesSaving, setNotesSaving] = useState(false)
  const [notesSavedAt, setNotesSavedAt] = useState<number | null>(null)

  useEffect(() => {
    if (!orderCode) return
    adminFetch<Order>(`/api/admin/orders/${orderCode}`)
      .then((o) => {
        setOrder(o)
        setNotes(o.notes ?? "")
      })
      .catch((e) => setLoadError(e instanceof Error ? e.message : "Failed to load order"))
  }, [orderCode])

  const saveNotes = useCallback(async () => {
    if (!order) return
    setNotesSaving(true)
    try {
      const updated = await adminFetch<Order>(`/api/admin/orders/${order.orderCode}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "notes", notes }),
      })
      setOrder(updated)
      setNotesSavedAt(Date.now())
    } catch (e) {
      setFlash({ tone: "error", text: e instanceof Error ? e.message : "Could not save notes." })
    } finally {
      setNotesSaving(false)
    }
  }, [order, notes])

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setFlash({ tone: "success", text: `${label} copied.` })
    } catch {

    }
  }

  useEffect(() => {
    if (!flash) return
    const t = setTimeout(() => setFlash(null), 4000)
    return () => clearTimeout(t)
  }, [flash])

  const dialogTarget = useMemo(() => {
    if (!order) return null
    let credit: CreditTarget | null = null
    if (order.invoiceNumber) {
      const deadline = creditNoteDeadline(order.invoiceDate ?? order.updatedAt)
      const remaining = remainingQuantities(order.items, order.creditNotes.flatMap((c) => c.items))
      credit = {
        invoiceNumber: order.invoiceNumber,
        deadline: new Date(deadline.getTime() - 1).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", year: "numeric" }),
        deadlinePassed: Date.now() >= deadline.getTime(),
        items: order.items.map((i) => ({
          id: i.id,
          name: i.name,
          detail: `${itemSizeLabel(i)}${i.color ? ` · ${i.color}` : ""}`,
          remaining: remaining.get(i.id) ?? 0,
          unitAmount: (i.taxableValue + i.taxAmount) / i.quantity,
        })),
      }
    }
    return { orderCode: order.orderCode, status: order.status, customerEmail: order.address?.email ?? null, credit }
  }, [order])

  if (loadError) {
    return (
      <>
        <AdminPageHeader title={`Order ${orderCode}`} />
        <Alert>{loadError}</Alert>
        <Link href="/admin/orders" className={`${btn.secondary} mt-6`}>
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to orders
        </Link>
      </>
    )
  }

  if (!order) {
    return (
      <>
        <AdminPageHeader title={`Order ${orderCode}`} />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Skeleton className="h-48" />
            <Skeleton className="h-40" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-40" />
            <Skeleton className="h-48" />
          </div>
        </div>
      </>
    )
  }

  const a = order.address
  const subtotal = order.amount + order.discount
  const transitions = allowedTransitions(order.status)
  const addressText = a ? [a.fullName, a.addressLine1, a.addressLine2, `${a.city}, ${a.state} ${a.pincode}`, a.phone].filter(Boolean).join("\n") : ""
  const waNumber = a ? `91${a.phone.replace(/\D/g, "").slice(-10)}` : ""
  const history = [...order.history].sort((x, y) => new Date(y.changedAt).getTime() - new Date(x.changedAt).getTime())
  const unconfirmedMtm = order.items.filter((i) => isSnapshot(i.measurements) && !i.measurementsConfirmedAt).length
  const shipBlock = shippingBlock(challanItems(order.items), order.challans)
  const noChallan = piecesWithoutChallan(challanItems(order.items), order.challans)
  const blockReason = (t: Transition) =>
    t.to === "PROCESSING" && unconfirmedMtm > 0
      ? "Confirm the made-to-measure measurements first"
      : t.to === "SHIPPED" && shipBlock
        ? "The pieces sent to the tailor must be back first"
        : undefined

  return (
    <>
      <Link href="/admin/orders" className="mb-4 inline-flex items-center gap-1.5 font-jost text-sm text-black/60 hover:text-black">
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        Orders
      </Link>

      <AdminPageHeader
        title={`Order ${order.orderCode}`}
        description={`Placed ${fmtDateTime(order.createdAt)} · ${paymentLabel(order.paymentMethod)}`}
        actions={
          <>
            <StatusBadge status={order.status} size="md" />
            <a href={`/invoice/${order.orderCode}`} target="_blank" rel="noopener" className={btn.secondary}>
              <ExternalLink className="h-4 w-4" strokeWidth={1.75} aria-hidden /> {order.invoiceNumber ? "Tax invoice" : "Order confirmation"}
            </a>
            <a href={`/api/invoice/${order.orderCode}.pdf`} download className={btn.secondary}>
              <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden /> PDF
            </a>
          </>
        }
      />

      {flash && (
        <div className="mb-5">
          <Alert tone={flash.tone} onDismiss={() => setFlash(null)}>
            {flash.text}
          </Alert>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">

        <div className="space-y-6 lg:col-span-2">

          <Card title="Next step">
            {transitions.length === 0 ? (
              <p className="font-jost text-sm text-black/60">This order is closed. No further changes are expected.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {transitions.map((t) => (
                  <button
                    key={t.to}
                    type="button"
                    onClick={() => setPending(t)}
                    disabled={!!blockReason(t)}
                    title={blockReason(t)}
                    className={`${intentClass[t.intent]} disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}
            {unconfirmedMtm > 0 && ["UNDER_VERIFICATION", "VERIFIED"].includes(order.status) && (
              <p className="mt-4 rounded-md bg-amber-50 p-3 font-jost text-sm text-amber-900">
                Confirm the measurements for {unconfirmedMtm} made-to-measure {unconfirmedMtm === 1 ? "item" : "items"} with the customer before cutting. Processing can start once they are confirmed.
              </p>
            )}
            {transitions.some((t) => t.to === "SHIPPED") && shipBlock && (
              <p className="mt-4 rounded-md bg-amber-50 p-3 font-jost text-sm text-amber-900">{shippingBlockMessage(shipBlock)}</p>
            )}
            {transitions.some((t) => t.to === "SHIPPED") && !shipBlock && noChallan.length > 0 && (
              <p className="mt-4 rounded-md bg-stone-100 p-3 font-jost text-sm text-black/75" data-testid="no-challan-note">{withoutChallanNote(noChallan)}</p>
            )}
            {transitions.some((t) => t.to === "SHIPPED") && !shipBlock && !order.invoiceNumber && (
              <p className="mt-4 rounded-md bg-stone-100 p-3 font-jost text-sm text-black/75">
                Marking this order shipped issues the next tax invoice number.
                {gstinIsPlaceholder() && (
                  <strong className="mt-1 block text-amber-900">
                    The seller GSTIN is still a placeholder, so the invoice will be marked Specimen. Add the real GSTIN in lib/data/business.ts before shipping real orders.
                  </strong>
                )}
              </p>
            )}
            {order.status === "UNDER_VERIFICATION" && order.paymentMethod === "UPI_MANUAL" && (
              <p className="mt-4 rounded-md bg-amber-50 p-3 font-jost text-sm text-amber-900">
                Look for a UPI credit of <strong>{formatRupees(order.amount)}</strong> from <strong>{a?.fullName}</strong> around {fmtDateTime(order.createdAt)} before verifying.
                {order.paymentReference ? (
                  <> The customer gave the UPI reference <strong className="tabular-nums">{order.paymentReference}</strong>.</>
                ) : (
                  <> The customer did not enter a UPI reference.</>
                )}
              </p>
            )}
          </Card>

          {order.returnRequests.length > 0 && (
            <Card title="Return requests from the customer">
              <ul className="space-y-4 font-jost text-sm">
                {[...order.returnRequests].reverse().map((r) => {
                  const d = describeReturn(r)
                  return (
                    <li key={r.id} className="space-y-1">
                      <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                        <span className="font-semibold">
                          {d.resolution} · {d.reason}
                        </span>
                        <span className="text-xs text-black/50">{fmtDateTime(r.createdAt)}</span>
                      </p>
                      <ul className="text-black/70">
                        {d.items.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                      {d.note && <p className="text-black/70">Note: {d.note}</p>}
                      {d.photos && <p className="text-xs text-black/50">The customer was asked to send photos by WhatsApp or email.</p>}
                    </li>
                  )
                })}
              </ul>
            </Card>
          )}

          <Card title={`Items (${order.items.reduce((n, i) => n + i.quantity, 0)})`} padded={false}>
            <ul className="divide-y divide-black/5">
              {order.items.map((it) => (
                <li key={it.id} className="px-5 py-4">
                  <div className="flex items-center gap-4">
                    <div className="relative aspect-[3/4] w-12 shrink-0 overflow-hidden rounded bg-stone-100">
                      <Image src={it.coverThumbnail} alt="" fill sizes="3rem" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1 font-jost">
                      <Link href={`/shop/${it.slug}`} target="_blank" className="text-sm font-semibold hover:underline">
                        {it.name}
                      </Link>
                      <p className="text-xs text-black/55">
                        {itemSizeLabel(it)}{it.color ? ` · ${it.color}` : ""} · Qty {it.quantity} · {formatRupees(it.price)} each
                      </p>
                    </div>
                    <p className="font-jost text-sm font-semibold tabular-nums">{formatRupees(it.price * it.quantity)}</p>
                  </div>
                  {!isSnapshot(it.measurements) && measureAppPayload(order.orderCode, it, categoryOf(it.slug)) && (
                    <div className="mt-2 pl-16">
                      <Link
                        href={`/admin/measure?order=${encodeURIComponent(order.orderCode)}&item=${encodeURIComponent(it.id)}`}
                        className="inline-flex items-center gap-1.5 font-jost text-xs text-black/60 underline underline-offset-4 hover:text-black"
                      >
                        <Ruler className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden /> Open in Measurements (size {it.size})
                      </Link>
                    </div>
                  )}
                  {isSnapshot(it.measurements) && (
                    <MeasurementsPanel<Order>
                      orderCode={order.orderCode}
                      status={order.status}
                      itemId={it.id}
                      itemName={it.name}
                      snapshot={it.measurements}
                      confirmedAt={it.measurementsConfirmedAt}
                      confirmNote={it.measurementsConfirmNote}
                      customerFirstName={a?.fullName.split(" ")[0] ?? ""}
                      waNumber={waNumber}
                      onUpdated={(updated, message) => {
                        setOrder(updated)
                        setFlash({ tone: "success", text: message })
                      }}
                      onError={(message) => setFlash({ tone: "error", text: message })}
                    />
                  )}
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 border-t border-black/10 px-5 py-4 font-jost text-sm">
              <div className="flex justify-between text-black/65">
                <dt>Subtotal</dt>
                <dd className="tabular-nums text-black">{formatRupees(subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-black/65">
                  <dt>Discount{order.couponCode ? ` · ${order.couponCode}` : ""}</dt>
                  <dd className="tabular-nums text-black">−{formatRupees(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-black/10 pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatRupees(order.amount)}</dd>
              </div>
              <div className="flex justify-between pt-2 text-black/65">
                <dt>Taxable value</dt>
                <dd className="tabular-nums text-black">{formatRupeesExact(order.taxableValue)}</dd>
              </div>
              {order.placeOfSupply !== business.stateCode ? (
                <div className="flex justify-between text-black/65">
                  <dt>IGST 18%</dt>
                  <dd className="tabular-nums text-black">{formatRupeesExact(order.igst)}</dd>
                </div>
              ) : (
                <>
                  <div className="flex justify-between text-black/65">
                    <dt>CGST 9%</dt>
                    <dd className="tabular-nums text-black">{formatRupeesExact(order.cgst)}</dd>
                  </div>
                  <div className="flex justify-between text-black/65">
                    <dt>SGST 9%</dt>
                    <dd className="tabular-nums text-black">{formatRupeesExact(order.sgst)}</dd>
                  </div>
                </>
              )}
              <div className="flex justify-between text-black/65">
                <dt>Place of supply</dt>
                <dd className="text-black">{placeOfSupplyLabel(order.placeOfSupply)}</dd>
              </div>
              {order.buyerGstin && (
                <div className="flex justify-between gap-4 text-black/65">
                  <dt>Buyer GSTIN</dt>
                  <dd className="text-right text-black">{order.buyerGstin}{order.buyerName ? ` · ${order.buyerName}` : ""}</dd>
                </div>
              )}
              <div className="flex justify-between text-black/65">
                <dt>Tax invoice</dt>
                <dd className="text-black">
                  {order.invoiceNumber
                    ? `${order.invoiceNumber} · ${new Date(order.invoiceDate ?? order.updatedAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}`
                    : "Issued when marked shipped"}
                </dd>
              </div>
              {order.creditNotes.map((c) => (
                <div key={c.number} className="flex justify-between gap-4 text-black/65">
                  <dt>Credit note</dt>
                  <dd className="text-right text-black">
                    <a href={`/api/credit-note/${creditNoteSlug(c.number)}.pdf`} download className="underline underline-offset-4 hover:text-black/70">
                      {c.number}
                    </a>
                    {` · ${new Date(c.date).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })} · ${formatRupeesExact(c.amount)}`}
                    <span className="block text-xs text-black/50">{c.reason}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Card>

          <ChallansPanel<Order> order={order} onUpdated={setOrder} onFlash={(text) => setFlash({ tone: "success", text })} />

          <CostsPanel
            orderCode={order.orderCode}
            taxableValue={order.taxableValue}
            purchases={order.purchases}
            challans={order.challans}
            onChanged={(text) => {
              setFlash({ tone: "success", text })
              adminFetch<Order>(`/api/admin/orders/${order.orderCode}`).then(setOrder).catch(() => {})
            }}
          />

          <Card title="History" padded={false}>
            <ol className="divide-y divide-black/5">
              {history.map((h, i) => (
                <li key={h.id} className="flex gap-4 px-5 py-3.5">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${i === 0 ? "bg-black" : "bg-black/20"}`} aria-hidden />
                  <div className="min-w-0 flex-1 font-jost">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <p className="text-sm font-medium">{adminStatusLabel(h.status)}</p>
                      <p className="text-xs text-black/50">{fmtDateTime(h.changedAt)}</p>
                    </div>
                    {h.note && <p className="mt-1 text-sm text-black/65">{h.note}</p>}
                  </div>
                </li>
              ))}
              {history.length === 0 && <li className="px-5 py-4 font-jost text-sm text-black/50">No history recorded.</li>}
            </ol>
          </Card>
        </div>

        <div className="space-y-6">

          <Card
            title="Customer"
            action={
              a && (
                <button type="button" onClick={() => copy(addressText, "Address")} className={`${btn.ghost} !px-2 !py-1 !text-xs`}>
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden /> Copy
                </button>
              )
            }
          >
            {a ? (
              <div className="font-jost text-sm">
                {order.billingAddress && <p className="mb-1 text-xs font-semibold uppercase tracking-[0.15em] text-black/50">Shipping to</p>}
                <p className="font-semibold">{a.fullName}</p>
                <address className="mt-1 not-italic leading-relaxed text-black/70">
                  {a.addressLine1}
                  {a.addressLine2 ? `, ${a.addressLine2}` : ""}
                  <br />
                  {a.city}, {a.state} {a.pincode}
                </address>
                {order.billingAddress && (
                  <div className="mt-4 border-t border-black/10 pt-3">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-[0.15em] text-black/50">Billing address</p>
                    <p className="font-semibold">{order.billingAddress.fullName}</p>
                    <address className="mt-1 not-italic leading-relaxed text-black/70">
                      {order.billingAddress.addressLine1}
                      {order.billingAddress.addressLine2 ? `, ${order.billingAddress.addressLine2}` : ""}
                      <br />
                      {order.billingAddress.city}, {order.billingAddress.state} {order.billingAddress.pincode}
                    </address>
                  </div>
                )}
                <div className="mt-4 space-y-2">
                  <a href={`tel:${a.phone}`} className="flex items-center gap-2 text-black/75 hover:text-black">
                    <Phone className="h-4 w-4" strokeWidth={1.75} aria-hidden /> {a.phone}
                  </a>
                  {a.email && (
                    <a href={`mailto:${a.email}`} className="flex items-center gap-2 break-all text-black/75 hover:text-black">
                      <Mail className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden /> {a.email}
                    </a>
                  )}
                  <a
                    href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hello ${a.fullName.split(" ")[0]}, regarding your Piyush Bholla order ${order.orderCode}:`)}`}
                    target="_blank"
                    rel="noopener"
                    className="flex items-center gap-2 text-black/75 hover:text-black"
                  >
                    <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden /> WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <p className="font-jost text-sm text-black/50">No address on this order.</p>
            )}
          </Card>

          <Card title="Payment">
            <dl className="space-y-2 font-jost text-sm">
              <div className="flex justify-between">
                <dt className="text-black/60">Method</dt>
                <dd>{paymentLabel(order.paymentMethod)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-black/60">Amount</dt>
                <dd className="font-semibold tabular-nums">{formatRupees(order.amount)}</dd>
              </div>
              {order.paymentMethod === "UPI_MANUAL" && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-black/60">UPI reference</dt>
                  {order.paymentReference ? (
                    <dd className="flex items-center gap-1 font-mono text-xs">
                      {order.paymentReference}
                      <button type="button" onClick={() => copy(order.paymentReference!, "UPI reference")} aria-label="Copy UPI reference" className="rounded p-1 hover:bg-black/5">
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    </dd>
                  ) : (
                    <dd className="text-black/50">Not given</dd>
                  )}
                </div>
              )}
              {order.razorpayPaymentId && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-black/60">Razorpay</dt>
                  <dd className="flex items-center gap-1 font-mono text-xs">
                    {order.razorpayPaymentId}
                    <button type="button" onClick={() => copy(order.razorpayPaymentId!, "Payment ID")} aria-label="Copy payment ID" className="rounded p-1 hover:bg-black/5">
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-black/60">Last updated</dt>
                <dd className="text-black/75">{fmtDateTime(order.updatedAt)}</dd>
              </div>
            </dl>
          </Card>

          <Card
            title="Internal notes"
            action={
              <span className="font-jost text-[11px] text-black/45">
                {notesSaving ? "Saving…" : notesSavedAt ? "Saved" : notes !== (order.notes ?? "") ? "Unsaved" : ""}
              </span>
            }
          >
            <textarea
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value)
                setNotesSavedAt(null)
              }}
              rows={5}
              placeholder="UTR, courier tracking number, customer calls… Only visible here."
              className={`${input} w-full resize-y`}
            />
            <div className="mt-3 flex justify-end">
              <button type="button" onClick={saveNotes} disabled={notesSaving || notes === (order.notes ?? "")} className={btn.primary}>
                Save notes
              </button>
            </div>
          </Card>
        </div>
      </div>

      <StatusChangeDialog<Order>
        target={pending ? dialogTarget : null}
        transition={pending}
        onClose={() => setPending(null)}
        onDone={(updated, summary) => {
          setOrder(updated)
          setFlash({ tone: "success", text: summary })
          setPending(null)
        }}
        onError={(message) => {
          setFlash({ tone: "error", text: message })
          setPending(null)
        }}
      />    </>
  )
}
