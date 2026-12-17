import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  CircleDot,
  Clock3,
  Plus,
  Search,
  TicketCheck,
} from 'lucide-react'
import Sidebar from './components/Sidebar'
import StatCard from './components/StatCard'
import TicketTable from './components/TicketTable'
import TicketFormModal from './components/TicketFormModal'
import TicketDetailsModal from './components/TicketDetailsModal'
import Toast from './components/Toast'
import {
  createTicket,
  deleteTicket,
  getTicket,
  getTickets,
  updateTicket,
} from './services/ticketApi'
import './App.css'

const initialFilters = {
  search: '',
  status: '',
  priority: '',
  category: '',
}

function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value))
}

function getErrorMessage(error) {
  return error.response?.data?.error || error.message || 'Something went wrong. Please try again.'
}

function App() {
  const [tickets, setTickets] = useState([])
  const [filters, setFilters] = useState(initialFilters)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const [toast, setToast] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [formTicket, setFormTicket] = useState(null)
  const [saving, setSaving] = useState(false)
  const [detailTicket, setDetailTicket] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [updatingTicketId, setUpdatingTicketId] = useState('')

  const showToast = useCallback((type, message) => {
    setToast({ type, message, id: Date.now() })
  }, [])

  useEffect(() => {
    let active = true
    const controller = new AbortController()

    getTickets({ signal: controller.signal })
      .then((data) => {
        if (active) {
          setTickets(data)
          setLoadError('')
        }
      })
      .catch((error) => {
        if (active && error.code !== 'ERR_CANCELED') {
          setLoadError(getErrorMessage(error))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [reloadToken])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const filteredTickets = useMemo(() => {
    const searchTerm = filters.search.trim().toLowerCase()

    return tickets.filter((ticket) => {
      const matchesSearch =
        !searchTerm ||
        `${ticket.title} ${ticket.description}`.toLowerCase().includes(searchTerm)
      const matchesStatus = !filters.status || ticket.status === filters.status
      const matchesPriority = !filters.priority || ticket.priority === filters.priority
      const matchesCategory = !filters.category || ticket.category === filters.category

      return matchesSearch && matchesStatus && matchesPriority && matchesCategory
    })
  }, [filters, tickets])

  const stats = useMemo(
    () => [
      {
        label: 'Total tickets',
        value: tickets.length,
        detail: 'Across all categories',
        icon: TicketCheck,
        tone: 'blue',
      },
      {
        label: 'Open',
        value: tickets.filter((ticket) => ticket.status === 'Open').length,
        detail: 'Waiting for support',
        icon: CircleDot,
        tone: 'violet',
      },
      {
        label: 'In progress',
        value: tickets.filter((ticket) => ticket.status === 'In Progress').length,
        detail: 'Currently being worked',
        icon: Clock3,
        tone: 'amber',
      },
      {
        label: 'Resolved',
        value: tickets.filter((ticket) => ticket.status === 'Resolved').length,
        detail: 'Successfully completed',
        icon: CheckCircle2,
        tone: 'green',
      },
      {
        label: 'Critical priority',
        value: tickets.filter((ticket) => ticket.priority === 'Critical').length,
        detail: 'Needs immediate attention',
        icon: AlertCircle,
        tone: 'red',
      },
    ],
    [tickets],
  )

  const recentTickets = useMemo(
    () =>
      [...tickets]
        .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt))
        .slice(0, 5),
    [tickets],
  )

  function refreshTickets() {
    setLoading(true)
    setReloadToken((current) => current + 1)
  }

  function openCreateForm() {
    setFormTicket(null)
    setFormOpen(true)
  }

  function openEditForm(ticket) {
    setDetailTicket(null)
    setFormTicket(ticket)
    setFormOpen(true)
  }

  async function openTicketDetails(ticket) {
    setDetailTicket(null)
    setDetailLoading(true)
    try {
      const result = await getTicket(ticket._id)
      setDetailTicket(result)
    } catch (error) {
      showToast('error', getErrorMessage(error))
    } finally {
      setDetailLoading(false)
    }
  }

  async function saveTicket(values) {
    setSaving(true)
    try {
      if (formTicket) {
        await updateTicket(formTicket._id, values)
        showToast('success', 'Ticket updated successfully.')
      } else {
        await createTicket(values)
        showToast('success', 'Ticket created successfully.')
      }
      setFormOpen(false)
      setFormTicket(null)
      refreshTickets()
    } catch (error) {
      showToast('error', getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  async function changeTicketStatus(ticket, status) {
    setUpdatingTicketId(ticket._id)
    try {
      await updateTicket(ticket._id, { status })
      showToast('success', 'Ticket status updated.')
      refreshTickets()
    } catch (error) {
      showToast('error', getErrorMessage(error))
    } finally {
      setUpdatingTicketId('')
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteTicket(deleteTarget._id)
      setDeleteTarget(null)
      if (detailTicket?._id === deleteTarget._id) setDetailTicket(null)
      showToast('success', 'Ticket deleted successfully.')
      refreshTickets()
    } catch (error) {
      showToast('error', getErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  function updateFilter(field, value) {
    setFilters((current) => ({ ...current, [field]: value }))
  }

  const hasActiveFilters = Object.values(filters).some(Boolean)

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Workspace</span>
            <span className="breadcrumb-divider">/</span>
            <strong>Overview</strong>
          </div>
          <div className="topbar-right">
            <span className="connection-indicator">
              <span className="connection-dot" />
              Live workspace
            </span>
            <div className="avatar" aria-label="IT support team">IT</div>
          </div>
        </header>

        <div className="page-content">
          <section className="page-heading" id="overview">
            <div>
              <p className="eyebrow">SUPPORT CENTER</p>
              <h1>Good day, team <span className="heading-sparkle">✦</span></h1>
              <p className="page-subtitle">Here&apos;s what&apos;s happening with your support queue today.</p>
            </div>
            <button type="button" className="button button-primary" onClick={openCreateForm}>
              <Plus size={18} strokeWidth={2.2} />
              <span>New ticket</span>
            </button>
          </section>

          {loadError && (
            <div className="error-banner" role="alert">
              <AlertCircle size={18} />
              <span>{loadError}</span>
              <button type="button" className="text-button" onClick={refreshTickets}>Try again</button>
            </div>
          )}

          <section className="stats-grid" aria-label="Ticket statistics">
            {stats.map((stat) => (
              <StatCard key={stat.label} {...stat} loading={loading} />
            ))}
          </section>

          <section className="dashboard-lower">
            <div className="ticket-panel" id="tickets">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">YOUR QUEUE</p>
                  <h2>All tickets <span className="count-pill">{filteredTickets.length}</span></h2>
                </div>
                <button type="button" className="button button-secondary panel-create" onClick={openCreateForm}>
                  <Plus size={17} />
                  Create ticket
                </button>
              </div>

              <div className="toolbar">
                <label className="search-field">
                  <Search size={17} aria-hidden="true" />
                  <input
                    type="search"
                    placeholder="Search title or description..."
                    value={filters.search}
                    onChange={(event) => updateFilter('search', event.target.value)}
                    aria-label="Search tickets by title or description"
                  />
                </label>
                <div className="filter-fields">
                  <select
                    value={filters.status}
                    onChange={(event) => updateFilter('status', event.target.value)}
                    aria-label="Filter by status"
                  >
                    <option value="">All statuses</option>
                    <option>Open</option>
                    <option>In Progress</option>
                    <option>Resolved</option>
                    <option>Closed</option>
                  </select>
                  <select
                    value={filters.priority}
                    onChange={(event) => updateFilter('priority', event.target.value)}
                    aria-label="Filter by priority"
                  >
                    <option value="">All priorities</option>
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Critical</option>
                  </select>
                  <select
                    value={filters.category}
                    onChange={(event) => updateFilter('category', event.target.value)}
                    aria-label="Filter by category"
                  >
                    <option value="">All categories</option>
                    <option>Hardware</option>
                    <option>Software</option>
                    <option>Network</option>
                    <option>Access</option>
                    <option>Other</option>
                  </select>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="clear-filters"
                      onClick={() => setFilters(initialFilters)}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <TicketTable
                tickets={filteredTickets}
                loading={loading}
                loadError={loadError}
                hasFilters={hasActiveFilters}
                updatingTicketId={updatingTicketId}
                onView={openTicketDetails}
                onEdit={openEditForm}
                onDelete={setDeleteTarget}
                onStatusChange={changeTicketStatus}
                onCreate={openCreateForm}
                onRetry={refreshTickets}
                formatDate={formatDate}
              />
            </div>

            <aside className="recent-panel">
              <div className="recent-heading">
                <div>
                  <p className="eyebrow">LATEST ACTIVITY</p>
                  <h2>Recent tickets</h2>
                </div>
                <a className="icon-link" href="#tickets" aria-label="View all tickets">
                  <ArrowUpRight size={17} />
                </a>
              </div>
              {loading ? (
                <div className="recent-skeletons" aria-label="Loading recent tickets">
                  <span /><span /><span /><span />
                </div>
              ) : recentTickets.length === 0 ? (
                <div className="recent-empty">
                  <TicketCheck size={24} />
                  <p>No tickets yet</p>
                  <span>New requests will show up here.</span>
                </div>
              ) : (
                <ul className="recent-list">
                  {recentTickets.map((ticket) => (
                    <li key={ticket._id}>
                      <button type="button" className="recent-ticket" onClick={() => openTicketDetails(ticket)}>
                        <span className={`recent-icon priority-bg-${ticket.priority?.toLowerCase() || 'medium'}`}>
                          <TicketCheck size={16} />
                        </span>
                        <span className="recent-copy">
                          <strong>{ticket.title}</strong>
                          <span>{ticket.requestedBy} · {formatDate(ticket.createdAt)}</span>
                        </span>
                        <ArrowUpRight size={15} className="recent-arrow" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="queue-note">
                <div className="queue-note-icon"><CheckCircle2 size={17} /></div>
                <div>
                  <strong>Keep the queue moving</strong>
                  <span>Update statuses as work progresses.</span>
                </div>
              </div>
            </aside>
          </section>

          <footer className="page-footer">
            <span>CloudDesk Support Workspace</span>
            <span>Ticket data synced with your helpdesk</span>
          </footer>
        </div>
      </main>

      {formOpen && (
        <TicketFormModal
          ticket={formTicket}
          saving={saving}
          onClose={() => {
            setFormOpen(false)
            setFormTicket(null)
          }}
          onSave={saveTicket}
        />
      )}

      {(detailTicket || detailLoading) && (
        <TicketDetailsModal
          ticket={detailTicket}
          loading={detailLoading}
          formatDate={formatDate}
          onClose={() => {
            setDetailTicket(null)
            setDetailLoading(false)
          }}
          onEdit={openEditForm}
          onDelete={setDeleteTarget}
        />
      )}

      {deleteTarget && (
        <div className="modal-backdrop" role="presentation">
          <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <div className="confirm-icon"><AlertCircle size={22} /></div>
            <h2 id="delete-title">Delete this ticket?</h2>
            <p>This will permanently remove <strong>{deleteTarget.title}</strong>. This action cannot be undone.</p>
            <div className="confirm-actions">
              <button type="button" className="button button-secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>
                Cancel
              </button>
              <button type="button" className="button button-danger" onClick={confirmDelete} disabled={deleting}>
                {deleting ? 'Deleting…' : 'Delete ticket'}
              </button>
            </div>
          </section>
        </div>
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}

export default App
