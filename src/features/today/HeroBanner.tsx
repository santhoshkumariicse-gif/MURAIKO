import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BookCheck, Clock, Plus, Sparkles } from 'lucide-react';
import type { LanguageMode, ScheduleEvent } from '@shared/types';
import { formatTime12h } from '@shared/domain/freeTime';
import { formatLocalizedFullDate, translate } from '@/i18n/translations';
import heroPlaneImg from '@/assets/hero-plane.jpg';

interface HeroBannerProps {
  date: string;
  userName: string;
  language: LanguageMode;
  dayPlanDone: number;
  dayPlanTotal: number;
  dayPlanPercent: number;
  nextEvent: ScheduleEvent | undefined;
  onPlanMyDay: () => void;
  onQuickCapture: () => void;
  onDailyReview: () => void;
}

function AnimatedPercent({ target }: { target: number }) {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    const start = display;
    if (start === target) return;
    const duration = 380;
    const startTime = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (target - start) * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return <>{display}%</>;
}

export function HeroBanner({
  date,
  userName,
  language,
  dayPlanDone,
  dayPlanTotal,
  dayPlanPercent,
  nextEvent,
  onPlanMyDay,
  onQuickCapture,
  onDailyReview,
}: HeroBannerProps) {
  const radius = 43;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.max(0, Math.min(100, dayPlanPercent));
  const strokeDashoffset = circumference * (1 - clampedPct / 100);

  const greetingName = userName.trim() || translate(language, 'hero.defaultName');

  return (
    <section
      className="relative overflow-hidden rounded-[14px] border"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: '#161311',
        minHeight: '132px',
      }}
    >
      {/* Locally bundled sunset airplane illustration */}
      <img
        src={heroPlaneImg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_42%] select-none"
      />

      {/* Warm espresso vignette ensuring crisp WCAG contrast for text on left and ring on right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(16,12,10,0.94) 0%, rgba(18,13,11,0.82) 38%, rgba(22,15,12,0.18) 68%, rgba(16,12,10,0.72) 100%)',
        }}
      />

      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-3.5">
        <div className="space-y-1.5 min-w-0">
          <p className="text-[11.5px] font-medium" style={{ color: '#C7BDB4' }}>
            {formatLocalizedFullDate(date, language)}
          </p>

          <h1 className="text-[24px] md:text-[28px] font-bold leading-tight tracking-tight text-[#F5F0EA]">
            {translate(language, 'hero.goodMorning')}{' '}
            <span style={{ color: '#F07638' }}>{greetingName}.</span>
          </h1>

          <div className="flex items-center gap-1.5 text-[11.5px]" style={{ color: '#D0C6BD' }}>
            <Clock className="h-3.5 w-3.5 shrink-0" style={{ color: '#F07638' }} />
            <span className="truncate">
              {nextEvent
                ? translate(language, 'hero.nextEvent', {
                    title: nextEvent.title,
                    time: formatTime12h(nextEvent.startTime),
                  })
                : translate(language, 'hero.noUpcoming')}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              onClick={onPlanMyDay}
              className="muraiko-btn-primary flex items-center gap-1.5 px-3 py-1.5 text-[12px] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{translate(language, 'hero.planMyDay')}</span>
            </button>
            <button
              type="button"
              onClick={onQuickCapture}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium text-[#F5F0EA] transition-colors hover:bg-white/10 cursor-pointer"
              style={{
                backgroundColor: 'rgba(22, 19, 17, 0.72)',
                border: '1px solid rgba(255, 240, 224, 0.16)',
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{translate(language, 'hero.quickCapture')}</span>
            </button>
            <button
              type="button"
              onClick={onDailyReview}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium text-[#F5F0EA] transition-colors hover:bg-white/10 cursor-pointer"
              style={{
                backgroundColor: 'rgba(22, 19, 17, 0.72)',
                border: '1px solid rgba(255, 240, 224, 0.16)',
              }}
            >
              <BookCheck className="h-3.5 w-3.5" />
              <span>{translate(language, 'hero.dailyReview')}</span>
            </button>
          </div>
        </div>

        {/* Circular Day Plan Progress Ring */}
        <div
          className="relative flex h-[112px] w-[112px] shrink-0 items-center justify-center rounded-full self-center sm:self-auto"
          style={{
            backgroundColor: 'rgba(15, 11, 9, 0.66)',
            border: '1px solid rgba(255, 240, 224, 0.1)',
            boxShadow:
              clampedPct === 100
                ? '0 0 28px rgba(240, 118, 56, 0.35)'
                : '0 0 18px rgba(240, 118, 56, 0.16)',
          }}
        >
          <svg
            width="102"
            height="102"
            viewBox="0 0 102 102"
            className="-rotate-90"
            aria-label={`${translate(language, 'hero.dayPlan')} ${clampedPct}%`}
          >
            <circle
              cx="51"
              cy="51"
              r={radius}
              fill="none"
              stroke="rgba(255, 240, 224, 0.12)"
              strokeWidth="6"
            />
            <motion.circle
              cx="51"
              cy="51"
              r={radius}
              fill="none"
              stroke="#F07638"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={false}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight px-3">
            <span
              className="text-[8.5px] font-medium mb-0.5 max-w-[70px] truncate"
              style={{ color: '#D0C6BD' }}
            >
              {translate(language, 'hero.dayPlan')}
            </span>
            <span className="text-[20px] font-bold text-[#F5F0EA] tabular-nums leading-none">
              <AnimatedPercent target={clampedPct} />
            </span>
            <span
              className="mt-0.5 text-[8.5px] tabular-nums max-w-[72px] truncate"
              style={{ color: '#B7ADA4' }}
            >
              {translate(language, 'hero.doneCount', { done: dayPlanDone, total: dayPlanTotal })}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
