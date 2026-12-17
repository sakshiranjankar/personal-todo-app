const TONE_CLASSES = {
  indigo: {
    iconBg: 'bg-indigo-50 text-indigo-700',
    ring: 'border-slate-200',
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-700',
    ring: 'border-slate-200',
  },
  emerald: {
    iconBg: 'bg-emerald-50 text-emerald-700',
    ring: 'border-slate-200',
  },
  rose: {
    iconBg: 'bg-rose-50 text-rose-700',
    ring: 'border-slate-200',
  },
};

export default function StatsCard({ title, value, subtitle, icon: Icon, tone = 'indigo' }) {
  const styles = TONE_CLASSES[tone] || TONE_CLASSES.indigo;

  return (
    <div
      className={`rounded-2xl border ${styles.ring} bg-white p-7 shadow-xs transition-shadow hover:shadow-sm`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[1rem] font-semibold text-[#4b5563]">{title}</p>
          <p className="mt-2.5 text-[2.75rem] leading-none font-bold tracking-tight text-[#111827]">
            {value}
          </p>
          {subtitle ? <p className="mt-2.5 text-[1rem] text-[#4b5563]">{subtitle}</p> : null}
        </div>
        {Icon ? (
          <div
            className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl ${styles.iconBg}`}
          >
            <Icon className="h-[1.5rem] w-[1.5rem]" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
