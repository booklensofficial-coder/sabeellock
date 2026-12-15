import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { ArrowLeft, BookOpen, Globe, ShieldCheck } from 'lucide-react';
import LockWallpaper from '../plugins/lockWallpaper';
import { DONATE_QR_IMAGE, WEBSITE_UPI_ID, WEBSITE_UPI_PAYEE } from '../config';
import { WEBSITE_COPY } from '../i18n/websiteCopy';
import { isNativeApp } from '../utils/platform';

const AMOUNT_PRESETS = ['', '1', '51', '101', '251', '501'];
const PILLAR_ICONS = [Globe, BookOpen, ShieldCheck];

function sanitizeAmount(raw) {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  const normalized = parts.length > 1 ? `${parts[0]}.${parts[1].slice(0, 2)}` : parts[0];
  const numeric = Number(normalized);
  if (!Number.isFinite(numeric) || numeric <= 0) return '';
  if (numeric > 100000) return '100000';
  return normalized;
}

function buildUpiPaymentUri(scheme, amount) {
  const params = new URLSearchParams({
    pa: WEBSITE_UPI_ID,
    pn: WEBSITE_UPI_PAYEE,
    tn: 'Support SabeelLock Sadaqah',
    cu: 'INR',
  });
  if (amount) {
    params.set('am', amount);
  }
  return `${scheme}?${params.toString()}`;
}

export default function DonatePage({
  onBack,
  copy = WEBSITE_COPY.en.donate,
  hasBottomNav = false,
}) {
  const [amountInput, setAmountInput] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [upiNotice, setUpiNotice] = useState('');
  const isNative = isNativeApp();

  const validAmount = useMemo(() => sanitizeAmount(amountInput), [amountInput]);
  const standardUpiUri = useMemo(
    () => buildUpiPaymentUri('upi://pay', validAmount),
    [validAmount]
  );

  useEffect(() => {
    if (!validAmount) {
      setQrDataUrl('');
      return undefined;
    }

    let active = true;
    QRCode.toDataURL(standardUpiUri, {
      width: 320,
      margin: 2,
      color: {
        dark: '#09090b',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [standardUpiUri, validAmount]);

  const displayedQr = validAmount && qrDataUrl ? qrDataUrl : DONATE_QR_IMAGE;

  return (
    <main
      id="main-content"
      className={`mx-auto max-w-4xl px-4 pt-6 sm:px-6 lg:px-8 ${
        hasBottomNav ? 'pb-24' : 'pb-12'
      }`}
    >
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-10 touch-manipulation items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50 active:scale-95 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{copy.backButton}</span>
        </button>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          {copy.badge}
        </span>
        <h2 className="mt-3 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
          {copy.heading}
        </h2>
        <div className="mt-3 max-w-3xl space-y-2.5 text-sm leading-relaxed text-slate-700">
          <p>{copy.para1}</p>
          <p className="text-slate-600">
            {copy.hadithBeforeSource}
            <strong className="font-semibold text-slate-900">{copy.hadithSource}</strong>
            {copy.hadithMiddle}
            <strong className="font-semibold text-slate-900">{copy.hadithCharityBold}</strong>
            {copy.hadithAfter}
          </p>
          <p className="text-slate-600">{copy.para3}</p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {copy.pillars.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx] || Globe;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex items-center gap-2 text-emerald-700">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <h3 className="text-xs font-semibold text-slate-900 sm:text-sm">
                    {pillar.title}
                  </h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {pillar.text}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.9fr] lg:items-start">
          {/* Left column: Amount + Pay Sadaqah */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
            <div>
              <label
                htmlFor="donate-amount-input"
                className="block text-sm font-semibold text-slate-900"
              >
                {copy.amountLabel}
              </label>
              <p className="mt-0.5 text-xs text-slate-600">{copy.amountHelper}</p>

              <div className="mt-3 flex flex-wrap gap-2">
                {AMOUNT_PRESETS.map((preset) => {
                  const selected = amountInput === preset;
                  return (
                    <button
                      key={preset || 'any'}
                      type="button"
                      onClick={() => setAmountInput(preset)}
                      className={`min-h-9 touch-manipulation rounded-xl border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                        selected
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {preset ? `₹${preset}` : copy.customAny}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center rounded-xl border border-slate-300 bg-white px-3.5 focus-within:border-emerald-600">
                <span className="text-base font-semibold text-slate-600" aria-hidden="true">
                  ₹
                </span>
                <input
                  id="donate-amount-input"
                  type="text"
                  inputMode="decimal"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value.replace(/[^0-9.]/g, ''))}
                  placeholder={copy.amountPlaceholder}
                  className="min-h-11 w-full bg-transparent px-2.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>

            {isNative ? (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    setUpiNotice('');
                    try {
                      await LockWallpaper.openUpiPayment({ upiUri: standardUpiUri });
                    } catch (error) {
                      setUpiNotice(error?.message || copy.noUpiNotice);
                    }
                  }}
                  className="mt-4 flex min-h-12 w-full touch-manipulation items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98]"
                >
                  {copy.payButton}
                </button>
                {upiNotice && (
                  <p className="mt-2.5 text-center text-xs text-amber-700">{upiNotice}</p>
                )}
              </>
            ) : (
              <a
                href={standardUpiUri}
                className="mt-4 flex min-h-12 w-full touch-manipulation items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98]"
              >
                {copy.payButton}
              </a>
            )}
          </div>

          {/* Right column: Scannable QR (UPI ID Hidden) & Mission Note */}
          <div className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">{copy.qrHeading}</h3>
              <p className="mt-1 text-xs text-slate-600">
                {validAmount ? copy.qrPrefilled(validAmount) : copy.qrDefault}
              </p>
            </div>

            <div className="my-5 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm">
              <img
                src={displayedQr}
                alt={copy.qrAlt}
                className="h-56 w-56 rounded-xl object-contain sm:h-60 sm:w-60"
              />
            </div>

            <div className="w-full rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
              <p className="text-xs font-medium leading-relaxed text-emerald-800 sm:text-sm">
                {copy.qrBottomNote}
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
