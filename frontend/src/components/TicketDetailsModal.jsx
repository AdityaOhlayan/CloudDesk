import { AlertCircle, CalendarDays, CircleUserRound, FolderKanban, Pencil, Trash2 } from 'lucide-react'
import Modal from './Modal'

function badgeStatusClass(status) {
  return status.toLowerCase().replaceAll(' ', '-')
}

function TicketDetailsModal({ ticket, loading, formatDate, onClose, onEdit, onDelete }) {
  if (loading || !ticket) {
    return (
      <Modal title="Ticket details" subtitle="Loading the latest ticket information." onClose={onClose}>
        <div className="detail-loading" role="status">
          <span className="spinner" />
          Loading ticket…
        </div>
      </Modal>
    )
  }

  return (
    <Modal title="Ticket details" subtitle={`Ticket #${ticket._id.slice(-6).toUpperCase()}`} onClose={onClose}>
      <div className="details-content">
        <div className="details-title-row">
          <h3>{ticket.title}</h3>
        </div>
        <div className="details-badges">
          <span className={`badge status-${badgeStatusClass(ticket.status)}`}>
            <span className="status-dot" />{ticket.status}
          </span>
          <span className={`badge priority-${ticket.priority.toLowerCase()}`}>
            <AlertCircle size={11} />{ticket.priority} priority
          </span>
          <span className="badge category-badge"><FolderKanban size={11} />{ticket.category}</span>
        </div>
        <p className="details-description">{ticket.description}</p>
        <dl className="detail-grid">
          <div>
            <dt><CircleUserRound size={12} /> Requested by</dt>
            <dd>{ticket.requestedBy}</dd>
          </div>
          <div>
            <dt><CalendarDays size={12} /> Created</dt>
            <dd>{formatDate(ticket.createdAt)}</dd>
          </div>
          <div>
            <dt><CalendarDays size={12} /> Last updated</dt>
            <dd>{formatDate(ticket.updatedAt)}</dd>
          </div>
        </dl>
        <div className="details-actions">
          <button type="button" className="button button-secondary" onClick={() => onDelete(ticket)}>
            <Trash2 size={14} /> Delete
          </button>
          <button type="button" className="button button-primary" onClick={() => onEdit(ticket)}>
            <Pencil size={14} /> Edit ticket
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default TicketDetailsModal
