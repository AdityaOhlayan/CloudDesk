import {
  Circle,
  Eye,
  FileText,
  Monitor,
  Pencil,
  Trash2,
  Wifi,
  KeyRound,
} from 'lucide-react'

const statuses = ['Open', 'In Progress', 'Resolved', 'Closed']

function statusClass(status) {
  return status.toLowerCase().replaceAll(' ', '-')
}

function priorityClass(priority) {
  return priority.toLowerCase()
}

function categoryIcon(category) {
  if (category === 'Hardware') return Monitor
  if (category === 'Network') return Wifi
  if (category === 'Access') return KeyRound
  return FileText
}

function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

function TicketTable({
  tickets,
  loading,
  loadError,
  hasFilters,
  updatingTicketId,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
  onCreate,
  onRetry,
  formatDate,
}) {
  if (loading && tickets.length === 0) {
    return <div className="table-loading" role="status">Loading tickets…</div>
  }

  if (!loading && tickets.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon"><FileText size={21} /></span>
        <strong>{loadError ? 'Unable to load tickets' : hasFilters ? 'No matching tickets' : 'Your queue is clear'}</strong>
        <p>{loadError || (hasFilters ? 'Try adjusting your search or filters.' : 'Create a ticket to get your support queue started.')}</p>
        {loadError ? (
          <button type="button" className="button button-secondary" onClick={onRetry}>Try again</button>
        ) : hasFilters ? null : (
          <button type="button" className="button button-primary" onClick={onCreate}>
            Create first ticket
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="table-wrap">
      <table className="ticket-table">
        <thead>
          <tr>
            <th scope="col">Ticket</th>
            <th scope="col">Requested by</th>
            <th scope="col">Priority</th>
            <th scope="col">Status</th>
            <th scope="col">Created</th>
            <th scope="col"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => {
            const CategoryIcon = categoryIcon(ticket.category)
            return (
              <tr key={ticket._id}>
                <td>
                  <div className="ticket-title-cell">
                    <span className="ticket-type-icon"><CategoryIcon size={15} /></span>
                    <span className="ticket-title-copy">
                      <strong title={ticket.title}>{ticket.title}</strong>
                      <span>{ticket.category}</span>
                    </span>
                  </div>
                </td>
                <td>
                  <span className="requester-cell">
                    <span className="requester-dot">{initials(ticket.requestedBy)}</span>
                    {ticket.requestedBy}
                  </span>
                </td>
                <td>
                  <span className={`badge priority-${priorityClass(ticket.priority)}`}>
                    <Circle size={7} fill="currentColor" />
                    {ticket.priority}
                  </span>
                </td>
                <td>
                  <select
                    className={`status-select status-${statusClass(ticket.status)}`}
                    value={ticket.status}
                    aria-label={`Update status for ${ticket.title}`}
                    disabled={updatingTicketId === ticket._id}
                    onChange={(event) => onStatusChange(ticket, event.target.value)}
                  >
                    {statuses.map((status) => <option key={status}>{status}</option>)}
                  </select>
                </td>
                <td>{formatDate(ticket.createdAt)}</td>
                <td>
                  <div className="action-buttons">
                    <button type="button" className="icon-button" aria-label={`View ${ticket.title}`} onClick={() => onView(ticket)}>
                      <Eye size={15} />
                    </button>
                    <button type="button" className="icon-button" aria-label={`Edit ${ticket.title}`} onClick={() => onEdit(ticket)}>
                      <Pencil size={14} />
                    </button>
                    <button type="button" className="icon-button danger" aria-label={`Delete ${ticket.title}`} onClick={() => onDelete(ticket)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default TicketTable
