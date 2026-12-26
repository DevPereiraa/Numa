import type { ReactNode } from 'react'
export const PageHeader = ({ title, lead, children }: { title: ReactNode; lead?: ReactNode; children?: ReactNode }) => (
  <header className="page-head">
    <div><h1>{title}</h1>{lead && <p>{lead}</p>}</div>
    {children && <div className="page-head__side">{children}</div>}
  </header>
)
