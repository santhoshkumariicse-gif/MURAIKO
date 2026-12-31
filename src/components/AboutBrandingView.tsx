import { useEffect, useState, type FormEvent } from 'react';
import { HardDrive, Info, Settings, ShieldCheck, User } from 'lucide-react';
import type { AppSettings, LanguageMode, WorkspaceMode } from '@shared/types';
import { PRIVACY_POLICY_VERSION } from '@shared/privacy';
import { BrandMark } from './BrandMark';
import { PrivacyPolicyView } from './PrivacyPolicyView';

interface AboutBrandingViewProps {
  language: LanguageMode;
  workspace: WorkspaceMode;
  settings: AppSettings | undefined;
  onUpdateName: (name: string) => Promise<void>;
  onAcknowledgePolicy: () => Promise<void>;
  onBackToToday: () => void;
}

/**
 * Branding, Settings (display name editor), Privacy Policy access, and Backup header
 * displayed on the `More` route.
 */
export function AboutBrandingView({
  language,
  workspace,
  settings,
  onUpdateName,
  onAcknowledgePolicy,
  onBackToToday,
}: AboutBrandingViewProps) {
  const isTa = language === 'ta';
  const [nameInput, setNameInput] = useState(settings?.userName ?? '');
  const [savedFlag, setSavedFlag] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);

  useEffect(() => {
    setNameInput(settings?.userName ?? '');
  }, [settings?.userName, workspace]);

  const isDemo = workspace === 'demo';
  const policyAccepted = settings?.privacyPolicyAcceptedVersion === PRIVACY_POLICY_VERSION;
  const policyOutdated =
    Boolean(settings?.privacyPolicyAcceptedVersion) &&
    settings?.privacyPolicyAcceptedVersion !== PRIVACY_POLICY_VERSION;

  const handleSaveName = async (e: FormEvent) => {
    e.preventDefault();
    if (isDemo) return;
    await onUpdateName(nameInput.trim());
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2000);
  };

  if (showPolicy) {
    return (
      <PrivacyPolicyView
        language={language}
        acceptedVersion={settings?.privacyPolicyAcceptedVersion ?? null}
        acceptedAt={settings?.privacyPolicyAcceptedAt ?? null}
        onBack={() => setShowPolicy(false)}
        onAcknowledge={() => {
          void onAcknowledgePolicy();
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl p-4 md:p-6 space-y-4">
      {/* About / Identity card (symbol + wordmark placement) */}
      <section className="muraiko-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="rounded-xl px-4 py-3 inline-flex items-center" style={{ backgroundColor: '#0D0B0A', border: '1px solid var(--border-subtle)' }}>
            <BrandMark variant="wordmark" size={38} />
          </div>
          <span
            className="self-start sm:self-center rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums"
            style={{
              backgroundColor: 'var(--bg-card-elevated)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            v0.1.0 · {isTa ? 'முழு ஆஃப்லைன்' : 'Offline-first'}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            <Info className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
            <span>{isTa ? 'MURAIKAL பற்றி' : 'About MURAIKAL'}</span>
          </div>
          <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {isTa
              ? 'உங்கள் அனைத்துப் பணிகள், பழக்கங்கள், நாட்குறிப்பு மற்றும் பகுப்பாய்வுத் தரவுகளும் உங்கள் சாதனத்தில் உள்ள SQLite தரவுத்தளத்தில் மட்டுமே சேமிக்கப்படுகின்றன. இணையத் தேவை இல்லை.'
              : 'Personal productivity workspace built for Windows and Android with strict offline-only SQLite storage, local assets, and zero accounts or telemetry.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onBackToToday}
            className="muraiko-btn-primary px-4 py-1.5 text-[12px] cursor-pointer"
          >
            {isTa ? 'இன்றைக்குத் திரும்பு' : 'Back to Today'}
          </button>
          <button
            type="button"
            onClick={() => setShowPolicy(true)}
            className="muraiko-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
            <span>{isTa ? 'தனியுரிமைக் கொள்கை' : 'Privacy Policy'}</span>
          </button>
        </div>
      </section>

      {/* Profile / Display name editor */}
      <section className="muraiko-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
            <h2 className="text-[13.5px] font-semibold">
              {isTa ? 'சுயவிவரப் பெயர்' : 'Profile & Display Name'}
            </h2>
          </div>
          <span
            className="rounded-full px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--bg-card-elevated)',
              color: isDemo ? 'var(--accent-success)' : 'var(--text-secondary)',
            }}
          >
            {isDemo
              ? isTa
                ? 'மாதிரி பணியிடம்'
                : 'Demo workspace'
              : isTa
                ? 'தனிப்பட்ட பணியிடம்'
                : 'Personal workspace'}
          </span>
        </div>

        <form onSubmit={(e) => void handleSaveName(e)} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            aria-label={isTa ? 'காட்சிப் பெயர்' : 'Display name'}
            maxLength={60}
            disabled={isDemo}
            className="muraiko-input flex-1 disabled:opacity-60"
            placeholder={isTa ? 'உங்கள் பெயர் (விருப்பம்)' : 'Your name (optional)'}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
          />
          <button
            type="submit"
            disabled={isDemo}
            className="muraiko-btn-primary px-4 py-1.5 text-[12px] cursor-pointer disabled:opacity-50 shrink-0"
          >
            {savedFlag ? (isTa ? 'சேமிக்கப்பட்டது' : 'Saved') : isTa ? 'சேமி' : 'Save'}
          </button>
        </form>

        <p className="text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
          {isDemo
            ? isTa
              ? 'மாதிரிப் பயனர் (Alex) பாதுகாக்கப்படுகிறார். உங்கள் பெயரை மாற்ற தனிப்பட்ட பணியிடத்திற்கு மாறவும்.'
              : 'Demo user (Alex) is preserved separately. Switch to Personal workspace to edit your own display name.'
            : isTa
              ? 'இந்தப் பெயர் உங்கள் சாதனத்தில் மட்டுமே சேமிக்கப்படும்.'
              : 'Stored strictly on this device. Leave blank to use the default greeting.'}
        </p>
      </section>

      {/* Settings & Privacy Policy + Local Backup */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <section className="muraiko-card p-5 space-y-2.5">
          <div className="flex items-center gap-2">
            <BrandMark variant="symbol" size={22} />
            <h2 className="text-[13.5px] font-semibold">
              {isTa ? 'அமைப்புகள் & தனியுரிமை' : 'Settings & Privacy'}
            </h2>
          </div>
          <p className="text-[12px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {isTa
              ? 'MURAIKAL Interlock சின்னம்: ஆழமான கருமை (#0D0B0A), ஆரஞ்சு (#F07638), செவ்வாரஞ்சு (#E63B22), வெள்ளி வெள்ளை (#F2F4F7).'
              : 'MURAIKAL Interlock symbol rendered from local SVG geometry using obsidian (#0D0B0A), orange (#F07638), warm red (#E63B22), and silver white (#F2F4F7).'}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowPolicy(true)}
              className="text-[11.5px] font-semibold underline underline-offset-2 cursor-pointer"
              style={{ color: 'var(--accent-primary)' }}
            >
              {isTa ? `தனியுரிமைக் கொள்கை (v${PRIVACY_POLICY_VERSION})` : `Privacy Policy (v${PRIVACY_POLICY_VERSION})`}
            </button>
            <span
              className="text-[10.5px]"
              style={{
                color: policyAccepted
                  ? 'var(--accent-success)'
                  : policyOutdated
                    ? 'var(--accent-warning)'
                    : 'var(--text-tertiary)',
              }}
            >
              {policyAccepted
                ? isTa
                  ? 'ஒப்புக்கொள்ளப்பட்டது'
                  : 'Acknowledged'
                : policyOutdated
                  ? isTa
                    ? 'புதிய பதிப்பு உள்ளது'
                    : 'Updated version'
                  : isTa
                    ? 'இன்னும் ஒப்புக்கொள்ளவில்லை'
                    : 'Not acknowledged'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
            <Settings className="h-3.5 w-3.5" />
            <span>{isTa ? 'முழு அமைப்புகள்: எதிர்காலப் பதிப்பு' : 'Additional preferences: future phase'}</span>
          </div>
        </section>

        <section className="muraiko-card p-5 space-y-2.5">
          <div className="flex items-center gap-2">
            <HardDrive className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
            <h2 className="text-[13.5px] font-semibold">
              {isTa ? 'உள்ளூர் காப்புப்பிரதி & மீட்டமைப்பு' : 'Local Backup & Restore'}
            </h2>
          </div>
          <p className="text-[12px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {isTa
              ? 'கிளவுட் இல்லாமல் உங்கள் SQLite காப்புப்பிரதிகளைச் சேமித்து மீட்டமைக்கும் வசதி எதிர்காலப் பதிப்பில் இணைக்கப்படும்.'
              : 'In-app offline JSON and SQLite backup/restore workflows are planned for a future phase — zero cloud dependency.'}
          </p>
          <div className="flex items-center gap-2 pt-1 text-[11px]" style={{ color: 'var(--accent-success)' }}>
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{isTa ? 'உள்ளூர் தரவு மட்டுமே' : 'Local-only · No network permissions'}</span>
          </div>
        </section>
      </div>
    </div>
  );
}
