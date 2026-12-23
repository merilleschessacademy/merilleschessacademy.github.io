import React, { useEffect, useState } from 'react';
import { CheckCircle2, Shirt, ShoppingBag, Tag, X } from 'lucide-react';
import type {
  ContactData,
  EnrolleeAccount,
  MerchItem,
  PaymentSettingsData,
  PreparedActionLinks,
  StudentTransaction,
  VoucherCode,
} from '../types';
import { buildActionLinks, validateVoucherCode } from '../data/defaultSiteData';
import { ActionLinksFeedback } from './ActionLinksFeedback';

interface MerchPageProps {
  items: MerchItem[];
  contact: ContactData;
  paymentSettings: PaymentSettingsData;
  currentStudent?: EnrolleeAccount | null;
  vouchers?: VoucherCode[];
  onAddTransaction?: (
    payload: Omit<StudentTransaction, 'id' | 'status' | 'createdAt'>
  ) => void;
  onRedeemVoucher?: (voucherId: string) => void;
}

function getStatusClasses(status: MerchItem['status']): string {
  if (status === 'Available') {
    return 'bg-[rgba(52,211,153,0.16)] text-[var(--green)]';
  }
  if (status === 'Pre-Order') {
    return 'bg-[rgba(244,213,109,0.2)] text-[var(--gold-light)] border border-[var(--border-gold)]';
  }
  return 'bg-[rgba(248,113,113,0.18)] text-[var(--red)]';
}

function parsePhpAmount(priceStr: string): number | null {
  const cleaned = (priceStr || '').replace(/,/g, '');
  const match = cleaned.match(/\d+(?:\.\d+)?/);
  if (!match) return null;
  const num = parseFloat(match[0]);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function parseSizes(sizesStr: string): string[] {
  const list = (sizesStr || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return list.length ? list : ['Free Size'];
}

export const MerchPage: React.FC<MerchPageProps> = ({
  items,
  contact,
  paymentSettings,
  currentStudent,
  vouchers = [],
  onAddTransaction,
  onRedeemVoucher,
}) => {
  const [selectedItem, setSelectedItem] = useState<MerchItem | null>(null);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [buyerName, setBuyerName] = useState('');
  const [buyerContact, setBuyerContact] = useState('');
  const [fulfillment, setFulfillment] = useState('Pick-up at Calapan Venue');
  const [paymentMode, setPaymentMode] = useState(
    paymentSettings.gcashEnabled ? 'GCash (Local)' : 'Wise (International)'
  );
  const [notes, setNotes] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<VoucherCode | null>(null);
  const [promoError, setPromoError] = useState('');
  const [actionLinks, setActionLinks] = useState<PreparedActionLinks | null>(
    null
  );

  useEffect(() => {
    if (!selectedItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedItem]);

  const handleOpenOrder = (item: MerchItem) => {
    const sizes = parseSizes(item.sizes);
    setSelectedItem(item);
    setSize(sizes[0]);
    setQty(1);
    if (currentStudent) {
      setBuyerName((prev) => prev || currentStudent.fullName);
      setBuyerContact(
        (prev) =>
          prev ||
          currentStudent.email ||
          currentStudent.mobile ||
          currentStudent.whatsapp ||
          ''
      );
    }
    setNotes('');
    setPromoInput('');
    setAppliedVoucher(null);
    setPromoError('');
    setActionLinks(null);
  };

  const activeUnitPrice = selectedItem ? parsePhpAmount(selectedItem.price) : null;
  const activeBaseTotal =
    selectedItem && activeUnitPrice !== null ? activeUnitPrice * qty : null;
  const merchVoucherCheck = appliedVoucher
    ? validateVoucherCode(
        appliedVoucher.code,
        vouchers,
        'merch',
        activeBaseTotal
      )
    : null;
  const merchDiscountPhp = merchVoucherCheck?.valid
    ? merchVoucherCheck.discountPhp
    : 0;
  const activeFinalTotal =
    activeBaseTotal !== null
      ? Math.max(0, activeBaseTotal - merchDiscountPhp)
      : null;
  const activeTotalDisplay =
    activeFinalTotal !== null ? `₱${activeFinalTotal.toLocaleString()}` : null;

  const handleApplyMerchVoucher = () => {
    const check = validateVoucherCode(
      promoInput,
      vouchers,
      'merch',
      activeBaseTotal
    );
    if (!check.valid || !check.voucher) {
      setPromoError(check.error || 'Invalid voucher code.');
      setAppliedVoucher(null);
      return;
    }
    setPromoError('');
    setAppliedVoucher(check.voucher);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    const hasVoucher = Boolean(merchVoucherCheck?.valid && appliedVoucher);
    const totalStr =
      activeFinalTotal !== null
        ? `₱${activeFinalTotal.toLocaleString()}`
        : `${qty} × ${selectedItem.price}`;
    const cleanName = buyerName.trim();
    const cleanContact = buyerContact.trim();
    const cleanNotes = notes.trim();
    const promoNote = hasVoucher
      ? ` · Promo: ${appliedVoucher!.code} (-₱${merchDiscountPhp.toLocaleString()})`
      : '';

    if (hasVoucher && appliedVoucher && onRedeemVoucher) {
      onRedeemVoucher(appliedVoucher.id);
    }

    if (onAddTransaction) {
      onAddTransaction({
        studentId: currentStudent?.id || null,
        studentName: cleanName,
        contact: cleanContact,
        type: 'merch',
        title: selectedItem.name,
        details: `Size: ${size} · Qty: ${qty} · ${fulfillment}${promoNote}${cleanNotes ? ` · ${cleanNotes}` : ''}`,
        amount: totalStr,
        paymentMode,
      });
    }
    const msg = `MCA Merchandise Order\nItem: ${selectedItem.name} (${selectedItem.price})\nSize: ${size}\nQuantity: ${qty}${
      hasVoucher
        ? `\nPromo Code: ${appliedVoucher!.code} (-₱${merchDiscountPhp.toLocaleString()})`
        : ''
    }\nEstimated Total: ${totalStr}\nName: ${cleanName}\nContact: ${cleanContact}\nClaiming / Delivery: ${fulfillment}\nPayment Mode: ${paymentMode}\nNotes: ${cleanNotes || '—'}`;
    setActionLinks(
      buildActionLinks(
        contact.phone,
        contact.email,
        `MCA Merch Order: ${selectedItem.name} (x${qty})`,
        msg
      )
    );
    setBuyerName(currentStudent?.fullName || '');
    setBuyerContact(
      currentStudent
        ? currentStudent.email ||
            currentStudent.mobile ||
            currentStudent.whatsapp ||
            ''
        : ''
    );
    setNotes('');
    setAppliedVoucher(null);
    setPromoInput('');
    setPromoError('');
  };

  return (
    <section className="mca-page-fade">
      <div className="mca-page-header mb-10 pb-8 pt-10">
        <div className="mca-container text-center">
          <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
            MCA Store
          </span>
          <h1 className="mb-1.5 text-[clamp(1.9rem,3.6vw,2.75rem)] font-extrabold leading-[1.15] tracking-[-0.025em]">
            Official Merchandise
          </h1>
          <p className="mx-auto my-0 max-w-[64ch] text-[var(--text-muted)]">
            Represent Merilles Chess Academy with our official shirts and
            apparel. Place your order request below.
          </p>
        </div>
      </div>

      <div className="mca-container pb-16">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center text-[var(--text-muted)]">
            No merchandise items listed yet. Add items from the Admin Dashboard.
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-6">
            {items.map((item) => {
              const isSoldOut = item.status === 'Sold Out';
              return (
                <article
                  key={item.id}
                  className={`${
                    item.featured
                      ? 'mca-program-featured border'
                      : 'border border-[var(--border)] bg-[var(--surface)]'
                  } mca-card-shadow flex w-full max-w-[400px] flex-col overflow-hidden rounded-[14px] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg-alt)]">
                    {item.imageDataUrl ? (
                      <img
                        src={item.imageDataUrl}
                        alt={item.name}
                        className="h-full w-full object-cover transition duration-300 hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[linear-gradient(135deg,#173a82_0%,#07142e_100%)] text-[#f4d56d]">
                        <Shirt className="h-14 w-14 opacity-85" />
                        <span className="text-[0.75rem] font-semibold tracking-[0.04em] text-[#dbeafe]">
                          Photo coming soon
                        </span>
                      </div>
                    )}
                    <span
                      className={`${getStatusClasses(item.status)} absolute right-3 top-3 rounded-full px-2.5 py-1 text-[0.7rem] font-bold shadow-xs`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <span className="mb-1 text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[var(--gold-light)]">
                      {item.category || 'Merchandise'}
                    </span>
                    <h2 className="mb-2 mt-0 text-[1.16rem] font-extrabold leading-snug tracking-[-0.02em]">
                      {item.name}
                    </h2>
                    <p className="mb-3 text-[0.86rem] leading-relaxed text-[var(--text-muted)]">
                      {item.desc}
                    </p>

                    {item.sizes && (
                      <p className="mb-4 mt-auto text-[0.78rem] text-[var(--text-muted)]">
                        <strong className="text-[var(--text)]">Sizes:</strong>{' '}
                        {item.sizes}
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3.5">
                      <div>
                        <small className="block text-[0.68rem] font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
                          Price
                        </small>
                        <strong className="text-[1.28rem] font-extrabold tracking-[-0.02em] text-[var(--gold-light)]">
                          {item.price || 'TBA'}
                        </strong>
                      </div>
                      <button
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => handleOpenOrder(item)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] px-4 py-2.5 text-[0.84rem] font-bold transition ${
                          isSoldOut
                            ? 'cursor-not-allowed border border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] opacity-60'
                            : 'mca-btn-primary cursor-pointer hover:-translate-y-px hover:brightness-105'
                        }`}
                      >
                        <ShoppingBag className="h-4 w-4" />
                        {isSoldOut ? 'Sold Out' : 'Order Now'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="merch-order-title"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="mca-card-shadow max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-alt)] px-6 py-4">
              <div>
                <span className="text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[var(--gold-light)]">
                  Order Request
                </span>
                <h2
                  id="merch-order-title"
                  className="m-0 text-[1.18rem] font-extrabold tracking-[-0.02em]"
                >
                  {selectedItem.name}
                </h2>
                <p className="mb-0 mt-0.5 text-[0.86rem] font-bold text-[var(--gold-light)]">
                  {selectedItem.price}
                  {activeTotalDisplay && qty > 1 && (
                    <span className="ml-2 font-medium text-[var(--text-muted)]">
                      (Total: {activeTotalDisplay})
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close order modal"
                className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] transition hover:border-[var(--border-gold)] hover:text-[var(--gold-light)]"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleSubmitOrder} className="p-6">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="mb-3.5">
                  <label
                    htmlFor="merchSize"
                    className="mb-1.5 block text-[0.82rem] font-semibold text-[var(--text-muted)]"
                  >
                    Size
                  </label>
                  <select
                    id="merchSize"
                    className="mca-input"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                  >
                    {parseSizes(selectedItem.sizes).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3.5">
                  <label
                    htmlFor="merchQty"
                    className="mb-1.5 block text-[0.82rem] font-semibold text-[var(--text-muted)]"
                  >
                    Quantity
                  </label>
                  <input
                    id="merchQty"
                    type="number"
                    min={1}
                    max={50}
                    className="mca-input"
                    required
                    value={qty}
                    onChange={(e) =>
                      setQty(Math.max(1, Number(e.target.value) || 1))
                    }
                  />
                </div>
              </div>

              <div className="mb-3.5">
                <label
                  htmlFor="merchBuyerName"
                  className="mb-1.5 block text-[0.82rem] font-semibold text-[var(--text-muted)]"
                >
                  Full Name
                </label>
                <input
                  id="merchBuyerName"
                  type="text"
                  className="mca-input"
                  required
                  placeholder="Student or buyer name"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                />
              </div>

              <div className="mb-3.5">
                <label
                  htmlFor="merchBuyerContact"
                  className="mb-1.5 block text-[0.82rem] font-semibold text-[var(--text-muted)]"
                >
                  Mobile / WhatsApp / Email
                </label>
                <input
                  id="merchBuyerContact"
                  type="text"
                  className="mca-input"
                  required
                  placeholder="0912... or email"
                  value={buyerContact}
                  onChange={(e) => setBuyerContact(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="mb-3.5">
                  <label
                    htmlFor="merchFulfillment"
                    className="mb-1.5 block text-[0.82rem] font-semibold text-[var(--text-muted)]"
                  >
                    Claiming / Delivery
                  </label>
                  <select
                    id="merchFulfillment"
                    className="mca-input"
                    value={fulfillment}
                    onChange={(e) => setFulfillment(e.target.value)}
                  >
                    <option value="Pick-up at Calapan Venue">
                      Pick-up at Calapan Venue
                    </option>
                    <option value="Shipping / Delivery">
                      Shipping / Delivery
                    </option>
                  </select>
                </div>
                <div className="mb-3.5">
                  <label
                    htmlFor="merchPaymentMode"
                    className="mb-1.5 block text-[0.82rem] font-semibold text-[var(--text-muted)]"
                  >
                    Payment Mode
                  </label>
                  <select
                    id="merchPaymentMode"
                    className="mca-input"
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                  >
                    {paymentSettings.gcashEnabled && (
                      <option value="GCash (Local)">GCash (Local / PH)</option>
                    )}
                    {paymentSettings.wiseEnabled && (
                      <option value="Wise (International)">
                        Wise (International)
                      </option>
                    )}
                  </select>
                </div>
              </div>

              <div className="mb-4">
                <label
                  htmlFor="merchNotes"
                  className="mb-1.5 block text-[0.82rem] font-semibold text-[var(--text-muted)]"
                >
                  Notes / Shipping Address (Optional)
                </label>
                <textarea
                  id="merchNotes"
                  rows={2}
                  className="mca-input"
                  placeholder="Optional details, delivery address, or custom request..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[0.74rem] font-bold uppercase tracking-[0.06em] text-[var(--gold-light)]">
                    <Tag className="h-3.5 w-3.5" />
                    Promo / Voucher Code
                  </span>
                  {merchDiscountPhp > 0 && (
                    <span className="text-[0.74rem] font-extrabold text-[var(--green)]">
                      -₱{merchDiscountPhp.toLocaleString()} applied
                    </span>
                  )}
                </div>
                {merchVoucherCheck?.valid && appliedVoucher ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[rgba(52,211,153,0.35)] bg-[rgba(52,211,153,0.1)] px-3 py-2 text-[0.78rem]">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--green)]" />
                      <strong>{appliedVoucher.code}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedVoucher(null);
                        setPromoInput('');
                        setPromoError('');
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[0.7rem] font-bold text-[var(--text-muted)] hover:text-[var(--red)]"
                    >
                      <X className="h-3 w-3" /> Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="mca-input flex-1 uppercase"
                      placeholder="Enter code (optional)"
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value.toUpperCase());
                        if (promoError) setPromoError('');
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleApplyMerchVoucher}
                      className="mca-btn-secondary shrink-0 cursor-pointer rounded-[10px] px-3.5 py-2 text-[0.78rem] font-bold"
                    >
                      Apply
                    </button>
                  </div>
                )}
                {promoError && (
                  <p className="mb-0 mt-1.5 text-[0.74rem] font-semibold text-[var(--red)]">
                    {promoError}
                  </p>
                )}
                {activeBaseTotal !== null && merchDiscountPhp > 0 && activeTotalDisplay && (
                  <div className="mt-2 flex items-center justify-between border-t border-[var(--border)] pt-2 text-[0.8rem]">
                    <span className="text-[var(--text-muted)]">Discounted Total</span>
                    <span>
                      <s className="mr-2 text-[var(--text-muted)]">
                        ₱{activeBaseTotal.toLocaleString()}
                      </s>
                      <strong className="text-[0.94rem] text-[var(--gold-light)]">
                        {activeTotalDisplay}
                      </strong>
                    </span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="mca-btn-primary w-full cursor-pointer rounded-[10px] px-4 py-3 text-[0.9rem] font-bold transition hover:-translate-y-px hover:brightness-105"
              >
                {activeTotalDisplay
                  ? `Submit Order (${activeTotalDisplay})`
                  : 'Submit Order Request'}
              </button>
              {currentStudent && (
                <p className="mb-0 mt-2 text-center text-[0.76rem] text-[var(--text-muted)]">
                  Saved automatically to your{' '}
                  <strong className="text-[var(--gold-light)]">
                    My Account
                  </strong>{' '}
                  transaction history.
                </p>
              )}

              <ActionLinksFeedback actionLinks={actionLinks} />
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
