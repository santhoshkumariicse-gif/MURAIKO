import { HardDrive, Info, Settings, ShieldCheck } from 'lucide-react';
import type { LanguageMode } from '@shared/types';
import { BrandMark } from './BrandMark';

interface AboutBrandingViewProps {
  language: LanguageMode;
  onBackToToday: () => void;
}

/**
 * Branding showcase for About, Settings identity, and Backup/Restore headers
 * displayed on the `More` route without starting Phase 5 backend modules.
 */
export function AboutBrandingView({ language, onBackToToday }: AboutBrandingViewProps) {
  const isTa = language === 'ta';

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
            <span>{isTa ? 'MURAIKO பற்றி' : 'About MURAIKO'}</span>
          </div>
          <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {isTa
              ? 'உங்கள் அனைத்துப் பணிகள், பழக்கங்கள், நாட்குறிப்பு மற்றும் பகுப்பாய்வுத் தரவுகளும் உங்கள் சாதனத்தில் உள்ள SQLite தரவுத்தளத்தில் மட்டுமே சேமிக்கப்படுகின்றன. இணையத் தேவை இல்லை.'
              : 'Personal productivity workspace built for Windows and Android with strict offline-only SQLite storage, local assets, and zero accounts or telemetry.'}
          </p>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={onBackToToday}
            className="muraiko-btn-primary px-4 py-1.5 text-[12px] cursor-pointer"
          >
            {isTa ? 'இன்றைக்குத் திரும்பு' : 'Back to Today'}
          </button>
        </div>
      </section>

      {/* Settings branding section preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <section className="muraiko-card p-5 space-y-2.5">
          <div className="flex items-center gap-2">
            <BrandMark variant="symbol" size={22} />
            <h2 className="text-[13.5px] font-semibold">
              {isTa ? 'அமைப்புகள் & அடையாளம்' : 'Settings & Brand Identity'}
            </h2>
          </div>
          <p className="text-[12px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {isTa
              ? 'MURAIKO Interlock சின்னம்: ஆழமான கருமை (#0D0B0A), ஆரஞ்சு (#F07638), செவ்வாரஞ்சு (#E63B22), வெள்ளி வெள்ளை (#F2F4F7).'
              : 'MURAIKO Interlock symbol rendered from local SVG geometry using obsidian (#0D0B0A), orange (#F07638), warm red (#E63B22), and silver white (#F2F4F7).'}
          </p>
          <div className="flex items-center gap-2 pt-1 text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
            <Settings className="h-3.5 w-3.5" />
            <span>{isTa ? 'முழு அமைப்புகள்: Phase 5–6' : 'Full preferences scheduled: Phase 5–6'}</span>
          </div>
        </section>

        {/* Local Backup & Restore branding header preview */}
        <section className="muraiko-card p-5 space-y-2.5">
          <div className="flex items-center gap-2">
            <HardDrive className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
            <h2 className="text-[13.5px] font-semibold">
              {isTa ? 'உள்ளூர் காப்புப்பிரதி & மீட்டமைப்பு' : 'Local Backup & Restore'}
            </h2>
          </div>
          <p className="text-[12px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {isTa
              ? 'கிளவுட் இல்லாமல் உங்கள் SQLite காப்புப்பிரதிகளைச் சேமித்து மீட்டமைக்கும் வசதி Phase 6-ல் இணைக்கப்படும்.'
              : 'Offline versioned JSON and SQLite backup/restore workflows arrive in Phase 6 — zero cloud dependency.'}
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
