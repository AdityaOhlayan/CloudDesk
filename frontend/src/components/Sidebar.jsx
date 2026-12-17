import { Cloud, LayoutDashboard, LifeBuoy, Ticket } from 'lucide-react'

function Sidebar() {
  return (
    <aside className="sidebar">
      <a className="brand" href="#overview" aria-label="CloudDesk home">
        <span className="brand-mark"><Cloud size={21} strokeWidth={2.2} /></span>
        <span className="brand-name">Cloud<span>Desk</span></span>
      </a>

      <p className="workspace-label">WORKSPACE</p>
      <nav className="side-nav" aria-label="Main navigation">
        <a className="active" href="#overview" aria-current="page">
          <LayoutDashboard size={17} />
          <span>Overview</span>
        </a>
        <a href="#tickets">
          <Ticket size={17} />
          <span>Tickets</span>
        </a>
      </nav>

      <div className="sidebar-spacer" />

      <div className="sidebar-help">
        <div className="sidebar-help-icon"><LifeBuoy size={16} /></div>
        <div>
          <strong>Need a hand?</strong>
          <span>Your support workspace is ready.</span>
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-avatar">IT</div>
        <div className="sidebar-user-copy">
          <strong>Support team</strong>
          <span>CloudDesk workspace</span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
