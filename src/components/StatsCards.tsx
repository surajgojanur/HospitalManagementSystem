export function StatsCards({ values }: { values: { label: string; value: number | string }[] }) {
  return <dl className="grid stats">
    {values.map(({ label, value }) => <div key={label} className="panel">
      <dt>{label}</dt><dd>{value}</dd>
    </div>)}
  </dl>
}
