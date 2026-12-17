import { useState } from 'react'
import Modal from './Modal'

const categories = ['Hardware', 'Software', 'Network', 'Access', 'Other']
const priorities = ['Low', 'Medium', 'High', 'Critical']
const statuses = ['Open', 'In Progress', 'Resolved', 'Closed']

function getInitialValues(ticket) {
  return {
    title: ticket?.title || '',
    description: ticket?.description || '',
    requestedBy: ticket?.requestedBy || '',
    category: ticket?.category || 'Other',
    priority: ticket?.priority || 'Medium',
    status: ticket?.status || 'Open',
  }
}

function TicketFormModal({ ticket, saving, onClose, onSave }) {
  const [form, setForm] = useState(() => getInitialValues(ticket))
  const [errors, setErrors] = useState({})
  const editing = Boolean(ticket)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function validate() {
    const nextErrors = {}
    if (!form.title.trim()) nextErrors.title = 'Enter a ticket title.'
    if (form.title.trim().length > 100) nextErrors.title = 'Title must be 100 characters or fewer.'
    if (!form.description.trim()) nextErrors.description = 'Enter a description.'
    if (form.description.trim().length > 1000) nextErrors.description = 'Description must be 1000 characters or fewer.'
    if (!form.requestedBy.trim()) nextErrors.requestedBy = 'Enter the requester name.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!validate()) return

    onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      requestedBy: form.requestedBy.trim(),
    })
  }

  return (
    <Modal
      title={editing ? 'Edit ticket' : 'Create a ticket'}
      subtitle={editing ? 'Update the request details below.' : 'Share a few details so the support team can help.'}
      onClose={onClose}
    >
      <form className="ticket-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-field full">
            <label htmlFor="ticket-title">Title <span className="required-mark">*</span></label>
            <input
              id="ticket-title"
              name="title"
              value={form.title}
              onChange={updateField}
              maxLength={100}
              placeholder="Briefly describe the issue"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'title-error' : undefined}
              autoFocus
            />
            {errors.title && <span className="field-error" id="title-error">{errors.title}</span>}
          </div>

          <div className="form-field full">
            <label htmlFor="ticket-description">Description <span className="required-mark">*</span></label>
            <textarea
              id="ticket-description"
              name="description"
              value={form.description}
              onChange={updateField}
              maxLength={1000}
              placeholder="Add helpful details about the request..."
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'description-error' : 'description-count'}
            />
            {errors.description ? (
              <span className="field-error" id="description-error">{errors.description}</span>
            ) : (
              <span className="character-count" id="description-count">{form.description.length}/1000</span>
            )}
          </div>

          <div className="form-field full">
            <label htmlFor="ticket-requester">Requested by <span className="required-mark">*</span></label>
            <input
              id="ticket-requester"
              name="requestedBy"
              value={form.requestedBy}
              onChange={updateField}
              placeholder="Name of the person requesting support"
              aria-invalid={Boolean(errors.requestedBy)}
              aria-describedby={errors.requestedBy ? 'requester-error' : undefined}
            />
            {errors.requestedBy && <span className="field-error" id="requester-error">{errors.requestedBy}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="ticket-category">Category</label>
            <select id="ticket-category" name="category" value={form.category} onChange={updateField}>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="ticket-priority">Priority</label>
            <select id="ticket-priority" name="priority" value={form.priority} onChange={updateField}>
              {priorities.map((priority) => <option key={priority}>{priority}</option>)}
            </select>
          </div>

          {editing && (
            <div className="form-field full">
              <label htmlFor="ticket-status">Status</label>
              <select id="ticket-status" name="status" value={form.status} onChange={updateField}>
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </div>
          )}
        </div>

        <div className="form-actions">
          <button type="button" className="button button-secondary" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="button button-primary" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Create ticket'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default TicketFormModal
