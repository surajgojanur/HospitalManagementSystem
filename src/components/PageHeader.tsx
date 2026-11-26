export function PageHeader({ title, description, children }: {
  title: string
  description?: string
  children?: React.ReactNode
}) {
  return <header className="page-heading">
    <div><h1>{title}</h1>{description && <p className="muted">{description}</p>}</div>
    {children}
  </header>
}
