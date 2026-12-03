import { ArrowRight, BookOpen, Heart, Languages, ShieldCheck } from 'lucide-react';

const UPCOMING_FEATURES = [
  {
    icon: BookOpen,
    title: 'Quran in App',
    description:
      'Read the Quran directly inside the app offline, alongside your daily lock screen verses.',
  },
  {
    icon: Languages,
    title: 'Roman English & Hinglish Meaning',
    description:
      'Clear Roman English transliteration paired with simple Hinglish meanings so anyone can understand.',
  },
  {
    icon: ShieldCheck,
    title: 'No Login, No Ads, No Data Breach',
    description:
      'No accounts, no ads, no tracking, and zero personal data collection. Everything stays 100% free.',
  },
];

const SADAQAH_HIGHLIGHTS = [
  'Starts from even ₹1 via any UPI app',
  'Helps bring SabeelLock to the Google Play Store',
  'Keeps the app ad-free and open to every Muslim',
];

export default function SupportMissionSection({ onDonate }) {
  return (
    <div className="mt-10 space-y-6">
      <section
        aria-labelledby="support-mission-heading"
        className="overflow-hidden rounded-3xl border border-zinc-700 bg-[#14161a] p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_0.95fr] lg:items-center">
          {/* Left column: Mission & Hadith */}
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-[#162922] px-3 py-1 text-xs font-semibold text-emerald-200">
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Support the Mission</span>
            </span>

            <h2
              id="support-mission-heading"
              className="text-xl font-semibold tracking-tight text-white sm:text-2xl"
            >
              Help Keep SabeelLock Alive and Launch on Google Play
            </h2>

            <p className="text-sm leading-relaxed text-zinc-200">
              On average, a person checks their phone lock screen{' '}
              <strong className="font-semibold text-white">60 to 100 times a day</strong>{' '}
              without any reason. Our mission is to turn those everyday glances into a
              path to remember and meet Allah through the Quran, and bring SabeelLock to
              Google Play so Muslims everywhere can benefit.
            </p>

            <blockquote className="rounded-2xl border border-zinc-700 border-l-4 border-l-emerald-400 bg-[#111317] px-4 py-3.5 text-xs leading-relaxed text-zinc-200 sm:text-sm">
              <p className="font-medium text-emerald-200">
                Prophet Muhammad (S.A.W.) said:
              </p>
              <p className="mt-1 text-zinc-100">
                &ldquo;Convey from me, even if it is one verse&rdquo; (Sahih al-Bukhari),
                and &ldquo;Charity does not decrease wealth&rdquo; (Sahih Muslim).
              </p>
            </blockquote>

            <p className="text-sm leading-relaxed text-zinc-300">
              Every small Sadaqah helps keep this project alive, ad-free, and accessible
              without barriers so every Muslim can receive a reminder of Allah every day.
            </p>
          </div>

          {/* Right column: Balanced modern Sadaqah action panel */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-700 bg-[#1a1d22] p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Sadaqah Jariyah
                </span>
                <span className="rounded-full border border-zinc-700 bg-[#111317] px-2.5 py-0.5 text-[11px] font-medium text-zinc-200">
                  100% Voluntary
                </span>
              </div>

              <h3 className="mt-2.5 text-base font-semibold text-white sm:text-lg">
                Join Hands to Spread the Quran
              </h3>

              <ul className="mt-4 space-y-2.5 text-xs text-zinc-200 sm:text-sm">
                {SADAQAH_HIGHLIGHTS.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-zinc-700 pt-5">
              <button
                type="button"
                onClick={onDonate}
                className="inline-flex min-h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.98]"
              >
                <span>Spread the Quran &amp; Earn Naiki</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="text-center text-xs text-zinc-300">
                Give even ₹1 of Sadaqah via UPI and earn ongoing Naiki.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="coming-next-heading"
        className="rounded-3xl border border-zinc-700 bg-[#14161a] p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center rounded-full border border-emerald-400/40 bg-[#162922] px-3 py-1 text-xs font-semibold text-emerald-200">
              Roadmap
            </span>

            <h2
              id="coming-next-heading"
              className="mt-3 text-lg font-semibold tracking-tight text-white sm:text-xl"
            >
              What Is Coming Next
            </h2>
          </div>

          <p className="text-xs text-zinc-300 sm:text-sm">
            Built to reach every Muslim without any barrier.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {UPCOMING_FEATURES.map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col rounded-2xl border border-zinc-700 bg-[#1a1d22] p-5 transition hover:border-zinc-600"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-[#162922] text-emerald-300">
                  <IconComponent className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-3.5 text-sm font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
