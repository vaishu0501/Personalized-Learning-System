export default function ScoreBadge({ score }) {
  const cfg =
    score === null || score === undefined ? { label: 'Not Started', cls: 'bg-slate-100 text-slate-500' }
    : score >= 70 ? { label: 'On Track',  cls: 'bg-emerald-100 text-emerald-700' }
    : score >= 50 ? { label: 'Average',   cls: 'bg-amber-100   text-amber-700' }
    :               { label: 'At Risk',   cls: 'bg-red-100     text-red-700' }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cfg.cls}`}>
      {cfg.label}
    </span>
  )
}