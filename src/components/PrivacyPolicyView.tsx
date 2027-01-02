import { ArrowLeft, ShieldCheck } from 'lucide-react';
import type { LanguageMode } from '@shared/types';
import { PRIVACY_POLICY_LAST_UPDATED, PRIVACY_POLICY_VERSION } from '@shared/privacy';

interface PolicySection {
  title: string;
  body: string[];
}

const SECTIONS_EN: PolicySection[] = [
  {
    title: '1. Introduction',
    body: [
      'MURAIKAL is an offline-first personal productivity application for Windows and Android. This policy explains what information you store in the app, where it resides, and what MURAIKAL does not do.',
    ],
  },
  {
    title: '2. Information MURAIKAL Collects',
    body: [
      'MURAIKAL does NOT collect information on any remote server. However, the app DOES store information that you choose to enter locally on your device, including:',
      '• Optional display name and derived initials (only if you choose to enter a name).',
      '• Tasks, notes, categories, due dates, priorities, and linked goals.',
      '• Calendar events, schedules, and durations.',
      '• Daily habits, completion logs, water glasses, sleep hours, and movement minutes.',
      '• Journal entries and income/expense balance entries.',
      '• App preferences (theme, language, daily goals, onboarding completion, and privacy policy acknowledgement version/timestamp).',
      'MURAIKAL does not ask for your date of birth, phone number, email address, contacts, or location.',
    ],
  },
  {
    title: '3. How Information Is Used',
    body: [
      'Your locally stored entries are used exclusively inside the app on your device to render your Today dashboard, Tasks, Calendar, Insights calculations, and personalization (such as greetings).',
    ],
  },
  {
    title: '4. Local Data Storage',
    body: [
      '• Windows (Desktop): stored in local SQLite database files (muraiko-personal.db and muraiko-demo.db) inside your Windows user data folder (%APPDATA%\\MURAIKAL\\, or preserved legacy %APPDATA%\\MURAIKO\\ when migrating pre-rebrand data).',
      '• Android (Mobile): stored in app-private native SQLite databases (muraiko-personal and muraiko-demo) via @capacitor-community/sqlite.',
      'Demo data (Alex) is stored in a separate database file from your Personal workspace.',
    ],
  },
  {
    title: '5. Offline Operation',
    body: [
      'MURAIKAL bundles its interface, fonts (Inter and Noto Sans Tamil), icons, and illustrations locally. No internet connection is required after installation. On Windows, Electron blocks non-local network requests and sets a strict Content Security Policy (connect-src \'none\'). On Android, cleartext traffic is disabled and android.permission.INTERNET is explicitly removed from the manifest.',
    ],
  },
  {
    title: '6. Data Sharing',
    body: [
      'MURAIKAL does not sell, rent, upload, or share your personal productivity data with third parties. There are no cloud accounts, remote APIs, or cloud synchronization features.',
    ],
  },
  {
    title: '7. Third-Party Services',
    body: [
      'MURAIKAL includes no analytics, advertising SDKs, telemetry, authentication providers, or crash-reporting services. Open-source runtime frameworks (React, Electron, Capacitor, better-sqlite3, @capacitor-community/sqlite, Lucide icons, Framer Motion, Zod, Zustand) execute locally on your device.',
    ],
  },
  {
    title: '8. Notifications and Device Permissions',
    body: [
      'The current Android build requests zero runtime (prompted) device permissions — no Internet, camera, contacts, microphone, location, or external storage access. Note: the merged Android manifest includes two normal (install-time, non-prompting) permissions — android.permission.USE_BIOMETRIC and android.permission.USE_FINGERPRINT — merged transitively by the local @capacitor-community/sqlite plugin via androidx.biometric:1.1.0. MURAIKAL does not invoke biometric authentication APIs. Persistent reminder notifications are not implemented in this version; if added in a future release, this policy will be updated.',
    ],
  },
  {
    title: '9. Backups and Data Export',
    body: [
      'In-app JSON/SQLite backup and restore controls are not yet implemented in this version (scheduled for a future release). Android cloud auto-backup (allowBackup) is explicitly disabled so data is not uploaded to Google Drive automatically. On Windows, advanced users may manually back up the local .db files inside their %APPDATA% MURAIKAL/MURAIKO directory.',
    ],
  },
  {
    title: '10. Data Retention',
    body: [
      'Data remains stored locally on your device until you edit or delete individual entries, clear the app data, or uninstall the application.',
    ],
  },
  {
    title: '11. Data Deletion',
    body: [
      'You can delete individual tasks, habits, and calendar events directly inside the app. A one-tap "Reset Personal Workspace" button is not yet implemented in this version. To remove all local data on Android, clear app storage in Android Settings or uninstall the app. On Windows, delete the local SQLite database files inside your %APPDATA% MURAIKAL/MURAIKO directory.',
    ],
  },
  {
    title: '12. Children\'s Privacy',
    body: [
      'MURAIKAL is designed with simple, plain language suitable for teenagers and adults and avoids collecting sensitive personal details such as emails, phone numbers, or location. Because this project has not yet undergone a formal legal review, no claim of statutory compliance with specific child-protection or regional privacy laws is made.',
    ],
  },
  {
    title: '13. Security',
    body: [
      'Windows uses Electron contextIsolation, sandboxed preload scripts, disabled nodeIntegration, strict CSP headers, and Zod IPC input validation. Android disables cleartext HTTP, mixed content, and WebView remote debugging. Note that local SQLite database files are currently stored unencrypted on disk; your device OS lock screen and disk encryption protect them at rest.',
    ],
  },
  {
    title: '14. Changes to This Policy',
    body: [
      `This document is version ${PRIVACY_POLICY_VERSION} (last updated ${PRIVACY_POLICY_LAST_UPDATED}). If material changes are made in a future release, the policy version will be incremented and MURAIKAL will show an update notice without deleting your existing records.`,
    ],
  },
  {
    title: '15. Contact Information',
    body: [
      '[OFFICIAL CONTACT PLACEHOLDER — Publisher legal entity, mailing address, and support email have not yet been supplied for this pre-release build.]',
    ],
  },
];

const SECTIONS_TA: PolicySection[] = [
  {
    title: '1. அறிமுகம்',
    body: [
      'MURAIKAL என்பது Windows மற்றும் Android-க்கான முழு ஆஃப்லைன் (offline-first) தனிப்பட்ட உற்பத்தித்திறன் செயலியாகும். நீங்கள் செயலியில் சேமிக்கும் தகவல்கள், அவை எங்கு சேமிக்கப்படுகின்றன, மற்றும் MURAIKAL செய்யாதவை குறித்து இந்தக் கொள்கை விளக்குகிறது.',
    ],
  },
  {
    title: '2. MURAIKAL சேமிக்கும் தகவல்கள்',
    body: [
      'MURAIKAL எந்தத் தொலைதூர சேவையகத்திற்கும் (remote server) தகவல்களை அனுப்புவதில்லை. இருப்பினும், நீங்கள் உங்கள் சாதனத்தில் உள்ளீடு செய்யும் கீழ்க்கண்ட தகவல்களை உள்ளூரில் சேமிக்கிறது:',
      '• விருப்பப் பெயர் மற்றும் அதன் முதல் எழுத்துகள் (நீங்கள் வழங்கினால் மட்டுமே).',
      '• பணிகள், குறிப்புகள், வகைகள், காலக்கெடு, முன்னுரிமைகள் மற்றும் இலக்குகள்.',
      '• நாட்காட்டி நிகழ்வுகள், நேர அட்டவணைகள் மற்றும் கால அளவுகள்.',
      '• தினசரி பழக்கங்கள், தண்ணீர், தூக்கம் மற்றும் உடற்பயிற்சி நேர அளவுகள்.',
      '• நாட்குறிப்புப் பதிவுகள் மற்றும் வரவு-செலவு பதிவுகள்.',
      '• செயலி அமைப்புகள் (தீம், மொழி, தினசரி இலக்குகள், வரவேற்பு நிலை, மற்றும் தனியுரிமைக் கொள்கை ஒப்புதல் பதிப்பு/நேரம்).',
      'MURAIKAL உங்கள் பிறந்த தேதி, தொலைபேசி எண், மின்னஞ்சல் முகவரி, தொடர்புகள் அல்லது இருப்பிடத்தைக் கேட்பதில்லை.',
    ],
  },
  {
    title: '3. தகவல்கள் எவ்வாறு பயன்படுத்தப்படுகின்றன',
    body: [
      'உள்ளூரில் சேமிக்கப்பட்ட தகவல்கள் இன்று (Today), பணிகள் (Tasks), நாட்காட்டி (Calendar), பகுப்பாய்வு (Insights) மற்றும் வரவேற்புச் செய்திகளை உங்கள் சாதனத்தில் மட்டுமே காண்பிக்கப் பயன்படுத்தப்படுகின்றன.',
    ],
  },
  {
    title: '4. உள்ளூர் தரவு சேமிப்பு',
    body: [
      '• Windows: உங்கள் கணினியின் %APPDATA%\\MURAIKAL\\ (அல்லது பழைய தரவைப் பாதுகாக்க %APPDATA%\\MURAIKO\\) கோப்புறையில் உள்ள muraiko-personal.db மற்றும் muraiko-demo.db SQLite கோப்புகளில் சேமிக்கப்படும்.',
      '• Android: @capacitor-community/sqlite வழியாக செயலியின் தனிப்பட்ட (app-private) native SQLite தரவுத்தளங்களில் (muraiko-personal மற்றும் muraiko-demo) சேமிக்கப்படும்.',
      'மாதிரித் தரவு (Alex) உங்கள் தனிப்பட்ட பணியிடத்திலிருந்து முற்றிலும் தனித்த கோப்பில் வைக்கப்படுகிறது.',
    ],
  },
  {
    title: '5. ஆஃப்லைன் இயக்கம்',
    body: [
      'செயலியின் வடிவமைப்பு, எழுத்துருக்கள் (Inter மற்றும் Noto Sans Tamil), சின்னங்கள் மற்றும் படங்கள் அனைத்தும் உள்ளூரிலேயே இணைக்கப்பட்டுள்ளன. நிறுவலுக்குப் பிறகு இணையம் தேவையில்லை. Windows-ல் Electron வெளிப்புற இணையக் கோரிக்கைகளைத் தடுக்கிறது (connect-src \'none\'). Android-ல் cleartext HTTP மற்றும் android.permission.INTERNET அனுமதி நீக்கப்பட்டுள்ளன.',
    ],
  },
  {
    title: '6. தரவுப் பகிர்வு',
    body: [
      'MURAIKAL உங்கள் தனிப்பட்ட தரவை மூன்றாம் தரப்பினருடன் விற்பதோ, பதிவேற்றுவதோ, பகிர்வதோ இல்லை. கிளவுட் கணக்கு, தொலைதூர API அல்லது கிளவுட் ஒத்திசைவு வசதிகள் எதுவும் இல்லை.',
    ],
  },
  {
    title: '7. மூன்றாம் தரப்பு சேவைகள்',
    body: [
      'விளம்பரங்கள், கண்காணிப்பு (analytics), டெலிமெட்ரி, உள்நுழைவு (authentication) அல்லது crash-reporting சேவைகள் எதுவும் இல்லை. திறந்த மூல நூலகங்கள் (React, Electron, Capacitor, SQLite, Framer Motion, Lucide, Zod, Zustand) உங்கள் சாதனத்திலேயே இயங்குகின்றன.',
    ],
  },
  {
    title: '8. அறிவிப்புகள் & சாதன அனுமதிகள்',
    body: [
      'தற்போதைய Android பதிப்பு பயனரிடம் கேட்கும் (runtime) சாதன அனுமதிகளை — இணையம், கேமரா, தொடர்புகள், மைக்ரோஃபோன், இருப்பிடம், வெளிப்புற சேமிப்பகம் — எதுவும் கோருவதில்லை. குறிப்பு: @capacitor-community/sqlite நூலகத்தின் androidx.biometric:1.1.0 சார்பு காரணமாக, android.permission.USE_BIOMETRIC மற்றும் android.permission.USE_FINGERPRINT ஆகிய இரண்டு சாதாரண (install-time) அனுமதிகள் merged manifest-ல் தானாகச் சேர்க்கப்படுகின்றன; MURAIKAL எந்த biometric வசதியையும் இயக்குவதில்லை. நினைவூட்டல் அறிவிப்புகள் (notifications) இந்தப் பதிப்பில் இன்னும் இணைக்கப்படவில்லை.',
    ],
  },
  {
    title: '9. காப்புப்பிரதி & தரவு ஏற்றுமதி',
    body: [
      'செயலிக்குள் JSON/SQLite காப்புப்பிரதி மற்றும் மீட்டமைப்பு வசதி இன்னும் இணைக்கப்படவில்லை (எதிர்காலப் பதிப்பில் திட்டமிடப்பட்டுள்ளது). Android Google Drive தானியங்கி காப்புப்பிரதி (allowBackup) முடக்கப்பட்டுள்ளது. Windows-ல் %APPDATA% கோப்புறையிலுள்ள .db கோப்புகளைக் கைமுறையாகக் காப்புப்பிரதி எடுக்கலாம்.',
    ],
  },
  {
    title: '10. தரவு இருப்புக் காலம்',
    body: [
      'நீங்கள் தனிப்பட்ட பதிவுகளைத் திருத்தும் வரை, நீக்கும் வரை அல்லது செயலியை/தரவை நீக்கும் வரை தகவல்கள் உங்கள் சாதனத்திலேயே இருக்கும்.',
    ],
  },
  {
    title: '11. தரவு நீக்கம்',
    body: [
      'பணிகள், பழக்கங்கள் மற்றும் நிகழ்வுகளைச் செயலியிலேயே தனித்தனியாக நீக்கலாம். ஒரே அழுத்தத்தில் பணியிடத்தை மீட்டமைக்கும் வசதி தற்போது இல்லை. Android-ல் அனைத்துத் தரவையும் நீக்க, Settings → App Storage → Clear Data செய்யலாம் அல்லது செயலியை நீக்கலாம். Windows-ல் %APPDATA% கோப்புறையிலுள்ள SQLite கோப்புகளை நீக்கலாம்.',
    ],
  },
  {
    title: '12. சிறுவர் & பதின்ம வயதினர் தனியுரிமை',
    body: [
      'இச்செயலி பதின்ம வயதினர் மற்றும் பெரியவர்களுக்குப் புரியும் எளிய மொழியில் உருவாக்கப்பட்டுள்ளது; மின்னஞ்சல், தொலைபேசி எண் அல்லது இருப்பிடம் போன்ற தேவையற்ற தகவல்களைச் சேகரிப்பதில்லை. முறையான சட்ட ஆய்வு இன்னும் செய்யப்படாததால், எந்தக் குறிப்பிட்ட சட்டத்திற்கும் முழு இணக்கம் (legal compliance) என்று இங்கே உரிமை கோரப்படவில்லை.',
    ],
  },
  {
    title: '13. பாதுகாப்பு',
    body: [
      'Windows-ல் Electron contextIsolation, sandbox, nodeIntegration=false, CSP மற்றும் Zod சரிபார்ப்பு பயன்படுத்தப்படுகிறது. Android-ல் cleartext HTTP, mixed content மற்றும் remote debugging முடக்கப்பட்டுள்ளன. உள்ளூர் SQLite கோப்புகள் தற்போது குறியாக்கம் (encryption) செய்யப்படாமல் சேமிக்கப்படுகின்றன; உங்கள் சாதனப் பூட்டு (screen lock) மற்றும் OS வட்டு குறியாக்கமே அவற்றைப் பாதுகாக்கும்.',
    ],
  },
  {
    title: '14. கொள்கை மாற்றங்கள்',
    body: [
      `இந்தக் கொள்கையின் பதிப்பு ${PRIVACY_POLICY_VERSION} (கடைசியாகப் புதுப்பிக்கப்பட்டது: ${PRIVACY_POLICY_LAST_UPDATED}). எதிர்காலத்தில் முக்கிய மாற்றங்கள் செய்யப்பட்டால், பதிப்பு எண் உயர்த்தப்பட்டு உங்கள் தரவை நீக்காமல் அறிவிப்பு காட்டப்படும்.`,
    ],
  },
  {
    title: '15. தொடர்பு கொள்ள',
    body: [
      '[அதிகாரப்பூர்வ தொடர்பு இடம் — இந்த pre-release பதிப்பிற்கு வெளியீட்டாளர் நிறுவனம், முகவரி மற்றும் ஆதரவு மின்னஞ்சல் இன்னும் வழங்கப்படவில்லை.]',
    ],
  },
];

interface PrivacyPolicyViewProps {
  language: LanguageMode;
  acceptedVersion: string | null;
  acceptedAt: string | null;
  onBack: () => void;
  onAcknowledge?: () => void;
  asModal?: boolean;
}

export function PrivacyPolicyView({
  language,
  acceptedVersion,
  acceptedAt,
  onBack,
  onAcknowledge,
  asModal = false,
}: PrivacyPolicyViewProps) {
  const isTa = language === 'ta';
  const sections = isTa ? SECTIONS_TA : SECTIONS_EN;
  const isCurrentAccepted = acceptedVersion === PRIVACY_POLICY_VERSION;

  const content = (
    <div className={asModal ? 'muraiko-card w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl' : 'mx-auto max-w-3xl p-4 md:p-6 space-y-4'}>
      <div
        className={`flex flex-wrap items-center justify-between gap-3 ${asModal ? 'px-5 py-4 border-b shrink-0' : 'muraiko-card p-5'}`}
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label={isTa ? 'பின்செல்' : 'Back'}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/5 cursor-pointer shrink-0"
            style={{ color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h1 className="text-[17px] font-bold tracking-tight flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
              <span>{isTa ? 'தனியுரிமைக் கொள்கை' : 'Privacy Policy'}</span>
            </h1>
            <p className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              {isTa
                ? `பதிப்பு ${PRIVACY_POLICY_VERSION} · புதுப்பிக்கப்பட்டது ${PRIVACY_POLICY_LAST_UPDATED}`
                : `Version ${PRIVACY_POLICY_VERSION} · Updated ${PRIVACY_POLICY_LAST_UPDATED}`}
            </p>
          </div>
        </div>

        <span
          className="rounded-full px-2.5 py-1 text-[10.5px] font-semibold"
          style={{
            backgroundColor: isCurrentAccepted
              ? 'rgba(74, 222, 128, 0.14)'
              : 'var(--bg-card-elevated)',
            color: isCurrentAccepted ? 'var(--accent-success)' : 'var(--text-secondary)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {isCurrentAccepted
            ? isTa
              ? `ஒப்புக்கொள்ளப்பட்டது (v${acceptedVersion})`
              : `Acknowledged (v${acceptedVersion})`
            : isTa
              ? 'உள்ளூர் தரவு மட்டுமே'
              : 'Local-only'}
        </span>
      </div>

      <div className={asModal ? 'flex-1 overflow-y-auto muraiko-scroll p-5 space-y-4' : 'muraiko-card p-5 md:p-6 space-y-5'}>
        {sections.map((section) => (
          <section key={section.title} className="space-y-1.5">
            <h2 className="text-[13.5px] font-semibold" style={{ color: 'var(--text-primary)' }}>
              {section.title}
            </h2>
            {section.body.map((para, idx) => (
              <p
                key={idx}
                className="text-[12.5px] leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {para}
              </p>
            ))}
          </section>
        ))}

        {acceptedAt && (
          <p className="pt-2 border-t text-[11px] tabular-nums" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-tertiary)' }}>
            {isTa ? `கடைசி ஒப்புதல்: ${acceptedAt}` : `Last acknowledged locally: ${acceptedAt}`}
          </p>
        )}
      </div>

      <div
        className={`flex items-center justify-end gap-2 ${asModal ? 'px-5 py-3.5 border-t shrink-0' : ''}`}
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {onAcknowledge && !isCurrentAccepted && (
          <button
            type="button"
            onClick={onAcknowledge}
            className="muraiko-btn-primary px-4 py-1.5 text-[12px] cursor-pointer"
          >
            {isTa ? 'புரிந்துகொண்டேன்' : 'I Understand'}
          </button>
        )}
        <button
          type="button"
          onClick={onBack}
          className="muraiko-btn-secondary px-4 py-1.5 text-[12px] cursor-pointer"
        >
          {isTa ? 'மூடு' : 'Close'}
        </button>
      </div>
    </div>
  );

  if (!asModal) {
    return content;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isTa ? 'தனியுரிமைக் கொள்கை' : 'Privacy Policy'}
    >
      {content}
    </div>
  );
}
