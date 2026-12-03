import { useEffect, useMemo, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import QRCode from 'qrcode';
import { ArrowLeft, BookOpen, Globe, ShieldCheck } from 'lucide-react';
import LockWallpaper from '../plugins/lockWallpaper';
import { WEBSITE_UPI_ID, WEBSITE_UPI_PAYEE } from '../config';

const AMOUNT_PRESETS = ['', '1', '51', '101', '251', '501'];

const CHARITY_PILLARS = [
  {
    icon: Globe,
    title: 'Launch on Google Play Store',
    text: 'Helps cover store publishing so any Muslim anywhere can install SabeelLock safely with one tap.',
  },
  {
    icon: BookOpen,
    title: 'Full Quran (Roman & Hinglish)',
    text: 'Supports adding the complete offline Quran with Roman English and simple Hinglish meanings inside the app.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero Ads & Zero Login Forever',
    text: 'Keeps SabeelLock 100% free without distracting ads, forced accounts, or ever touching user privacy.',
  },
];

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

export default function DonatePage({ onBack }) {
  const [amountInput, setAmountInput] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [upiNotice, setUpiNotice] = useState('');
  const isNative = Capacitor.isNativePlatform();

  const validAmount = useMemo(() => sanitizeAmount(amountInput), [amountInput]);
  const standardUpiUri = useMemo(
    () => buildUpiPaymentUri('upi://pay', validAmount),
    [validAmount]
  );

  useEffect(() => {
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
  }, [standardUpiUri]);

  return (
    <main id="main-content" className="mx-auto max-w-4xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-10 touch-manipulation items-center gap-2 rounded-xl border border-zinc-700 bg-[#14161a] px-3.5 py-2 text-xs font-medium text-zinc-100 transition hover:bg-[#1f2329] active:scale-95 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Wallpapers</span>
        </button>
      </div>

      <section className="rounded-3xl border border-zinc-700 bg-[#14161a] p-5 sm:p-8">
        <span className="inline-flex items-center rounded-full border border-emerald-400/40 bg-[#162922] px-3 py-1 text-xs font-semibold text-emerald-200">
          Voluntary Charity (Sadaqah)
        </span>
        <h2 className="mt-3 text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Join Hands in Sadaqah Jariyah to Spread the Quran
        </h2>
        <div className="mt-3 max-w-3xl space-y-2.5 text-sm leading-relaxed text-zinc-200">
          <p>
            Most people unlock and check their phone 60 to 100 times every day without realizing
            it. SabeelLock turns each of those moments into remembrance of Allah by placing
            a Quran verse right on the lock screen.
          </p>
          <p className="text-zinc-300">
            The Prophet Muhammad (S.A.W.) reminded us in <strong className="font-semibold text-white">Sahih Muslim</strong> that
            when a person passes away, their deeds come to an end except for three things,
            including <strong className="font-semibold text-white">ongoing charity (Sadaqah Jariyah)</strong> and
            beneficial knowledge that continues to benefit people. Every time someone reads
            even one ayah because you helped keep this app alive, your goodwill remains
            written for you, multiplied hundreds of times over in the Aakhirah.
          </p>
          <p className="text-zinc-300">
            There is no fixed amount and no pressure. Give purely out of your own goodwill,
            whether ₹1, ₹51, or whatever your heart intends, by choosing an amount below or
            scanning the QR in your UPI app.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {CHARITY_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-zinc-700 bg-[#1a1d22] p-4"
              >
                <div className="flex items-center gap-2 text-emerald-300">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <h3 className="text-xs font-semibold text-white sm:text-sm">
                    {pillar.title}
                  </h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                  {pillar.text}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.9fr] lg:items-start">
          {/* Left column: Amount + Pay Sadaqah */}
          <div className="flex flex-col rounded-2xl border border-zinc-700 bg-[#1a1d22] p-5 sm:p-6">
            <div>
              <label
                htmlFor="donate-amount-input"
                className="block text-sm font-semibold text-white"
              >
                Enter Amount in INR (Optional)
              </label>
              <p className="mt-0.5 text-xs text-zinc-300">
                Give whatever amount you wish, or leave blank to decide inside your UPI app.
              </p>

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
                          ? 'border-emerald-400 bg-[#162922] text-emerald-100'
                          : 'border-zinc-700 bg-[#14161a] text-zinc-200 hover:bg-[#23272e]'
                      }`}
                    >
                      {preset ? `₹${preset}` : 'Custom / Any'}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center rounded-xl border border-zinc-600 bg-[#111317] px-3.5 focus-within:border-emerald-400">
                <span className="text-base font-semibold text-zinc-300" aria-hidden="true">
                  ₹
                </span>
                <input
                  id="donate-amount-input"
                  type="text"
                  inputMode="decimal"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value.replace(/[^0-9.]/g, ''))}
                  placeholder="Any amount (e.g. 100)"
                  className="min-h-11 w-full bg-transparent px-2.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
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
                      setUpiNotice(
                        error?.message || 'No UPI app found on this phone. Scan the QR code below.'
                      );
                    }
                  }}
                  className="mt-4 flex min-h-12 w-full touch-manipulation items-center justify-center rounded-xl border border-emerald-400/50 bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.98]"
                >
                  Pay Sadaqah
                </button>
                {upiNotice && (
                  <p className="mt-2.5 text-center text-xs text-amber-200">{upiNotice}</p>
                )}
              </>
            ) : (
              <a
                href={standardUpiUri}
                className="mt-4 flex min-h-12 w-full touch-manipulation items-center justify-center rounded-xl border border-emerald-400/50 bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.98]"
              >
                Pay Sadaqah
              </a>
            )}
          </div>

          {/* Right column: Scannable QR & Mission Note */}
          <div className="flex flex-col items-center justify-between rounded-2xl border border-zinc-700 bg-[#1a1d22] p-5 text-center">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Or Scan with Any UPI App
              </h3>
              <p className="mt-1 text-xs text-zinc-300">
                {validAmount
                  ? `QR pre-filled for ₹${validAmount}`
                  : 'Scan from another phone or tablet'}
              </p>
            </div>

            <div className="my-5 overflow-hidden rounded-2xl border border-zinc-700 bg-white p-2.5 shadow-lg">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Scannable SabeelLock UPI QR code"
                  className="h-56 w-56 rounded-xl object-contain sm:h-60 sm:w-60"
                />
              ) : (
                <div className="flex h-56 w-56 items-center justify-center text-xs text-zinc-600 sm:h-60 sm:w-60">
                  Generating QR...
                </div>
              )}
            </div>

            <div className="w-full rounded-xl border border-emerald-400/30 bg-[#162922] px-4 py-3">
              <p className="text-xs font-medium leading-relaxed text-emerald-100 sm:text-sm">
                Help this app spread the Quran all over the world.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
