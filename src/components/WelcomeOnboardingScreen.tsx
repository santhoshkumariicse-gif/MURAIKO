import { useState, type FormEvent } from 'react';
import { Moon, ShieldCheck, Sun } from 'lucide-react';
import type { LanguageMode, ThemeMode } from '@shared/types';
import { PRIVACY_POLICY_VERSION } from '@shared/privacy';
import { BrandMark } from './BrandMark';
import { PrivacyPolicyView } from './PrivacyPolicyView';

interface WelcomeOnboardingScreenProps {
  language: LanguageMode;
  theme: ThemeMode;
  initialName: string;
  acceptedVersion: string | null;
  acceptedAt: string | null;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onComplete: (payload: { name: string; acknowledgedPolicy: boolean }) => Promise<void>;
  onSkip: () => Promise<void>;
}

/**
 * First-launch Personal workspace onboarding screen.
 * - Optional display name only (never asks for email, phone, DOB, or location).
 * - Visible Privacy Policy link and non-coercive acknowledgement checkbox.
 * - Allows immediate skip without blocking access.
 */
export function WelcomeOnboardingScreen({
  language,
  theme,
  initialName,
  acceptedVersion,
  acceptedAt,
  onToggleLanguage,
  onToggleTheme,
  onComplete,
  onSkip,
}: WelcomeOnboardingScreenProps) {
  const isTa = language === 'ta';
  const [name, setName] = useState(initialName);
  const [acknowledged, setAcknowledged] = useState(acceptedVersion === PRIVACY_POLICY_VERSION);
  const [showPolicy, setShowPolicy] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await onComplete({ name: name.trim(), acknowledgedPolicy: acknowledged });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkip = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await onSkip();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="flex min-h-full w-full flex-col items-center justify-center p-4 md:p-6 overflow-y-auto muraiko-scroll"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      {/* Corner language & theme toggles */}
      <div className="fixed right-4 top-4 flex items-center gap-2 z-10">
        <button
          type="button"
          onClick={onToggleLanguage}
          aria-label={isTa ? 'Switch language to English' : 'Switch language to Tamil'}
          className="rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          {isTa ? 'EN' : 'தமிழ்'}
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="flex h-7 w-7 items-center justify-center rounded-lg cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>
      </div>

      <main className="muraiko-card w-full max-w-md p-6 md:p-8 space-y-6 shadow-2xl">
        <div className="flex flex-col items-center text-center space-y-3">
          <div
            className="inline-flex rounded-xl px-4 py-3"
            style={{ backgroundColor: '#0D0B0A', border: '1px solid var(--border-subtle)' }}
          >
            <BrandMark variant="wordmark" size={34} />
          </div>

          <div className="space-y-1">
            <h1 className="text-[22px] font-bold tracking-tight">
              {isTa ? 'MURAIKAL-க்கு வரவேற்கிறோம்' : 'Welcome to MURAIKAL'}
            </h1>
            <p className="text-[13.5px]" style={{ color: 'var(--text-secondary)' }}>
              {isTa
                ? 'உங்கள் நாளை மேலும் அர்த்தமுள்ளதாக்குவோம்.'
                : "Let's make your day more meaningful."}
            </p>
          </div>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="onboarding-display-name"
              className="block text-[13px] font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {isTa ? 'உங்களை நாங்கள் எப்படி அழைக்க வேண்டும்?' : 'What should we call you?'}
            </label>
            <input
              id="onboarding-display-name"
              type="text"
              autoFocus
              maxLength={60}
              className="muraiko-input py-2.5 text-[14px]"
              placeholder={isTa ? 'உங்கள் பெயர் (விருப்பம்)' : 'Your name (optional)'}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <p className="text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
              {isTa
                ? 'இந்தச் சாதனத்தில் மட்டுமே சேமிக்கப்படும். எந்த சேவையகத்திற்கும் அனுப்பப்படாது.'
                : 'Saved strictly on this device. Never sent to any server.'}
            </p>
          </div>

          <div
            className="rounded-xl p-3.5 space-y-2.5"
            style={{
              backgroundColor: 'var(--bg-card-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="flex items-start gap-2 text-[11.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-primary)' }} />
              <div className="space-y-1">
                <p>
                  {isTa
                    ? 'உங்கள் பணிகள், பழக்கங்கள், நாட்குறிப்பு மற்றும் பெயர் அனைத்தும் உள்ளூர் SQLite தரவுத்தளத்தில் மட்டுமே சேமிக்கப்படுகின்றன.'
                    : 'Your tasks, habits, journal entries, and display name stay locally in SQLite on this device.'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowPolicy(true)}
                  className="font-semibold underline underline-offset-2 cursor-pointer"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {isTa ? 'தனியுரிமைக் கொள்கையைப் படிக்க' : 'Read Privacy Policy'}
                </button>
              </div>
            </div>

            <label className="flex items-start gap-2 text-[11.5px] cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
                className="mt-0.5 accent-[#F07638]"
              />
              <span style={{ color: 'var(--text-secondary)' }}>
                {isTa
                  ? `என் தரவு உள்ளூரில் சேமிக்கப்படுவதை நான் புரிந்துகொள்கிறேன் (தனியுரிமைக் கொள்கை v${PRIVACY_POLICY_VERSION}).`
                  : `I understand my productivity data is stored locally on this device (Privacy Policy v${PRIVACY_POLICY_VERSION}).`}
              </span>
            </label>
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="muraiko-btn-primary w-full py-2.5 text-[13.5px] cursor-pointer disabled:opacity-60"
            >
              {isTa ? 'தொடரவும்' : 'Continue'}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSkip()}
              className="muraiko-btn-secondary w-full py-2 text-[12.5px] cursor-pointer disabled:opacity-60"
            >
              {isTa ? 'இப்போது தவிர்' : 'Skip for now'}
            </button>
          </div>
        </form>
      </main>

      {showPolicy && (
        <PrivacyPolicyView
          asModal
          language={language}
          acceptedVersion={acknowledged ? PRIVACY_POLICY_VERSION : acceptedVersion}
          acceptedAt={acceptedAt}
          onBack={() => setShowPolicy(false)}
          onAcknowledge={() => {
            setAcknowledged(true);
            setShowPolicy(false);
          }}
        />
      )}
    </div>
  );
}
