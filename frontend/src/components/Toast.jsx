import { CheckCircle2, CircleAlert, X } from 'lucide-react'

function Toast({ toast, onDismiss }) {
  if (!toast) return null

  const Icon = toast.type === 'success' ? CheckCircle2 : CircleAlert

  return (
    <div className={`toast ${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'} key={toast.id}>
      <Icon className="toast-icon" size={18} />
      <span className="toast-message">{toast.message}</span>
      <button type="button" className="toast-dismiss" aria-label="Dismiss notification" onClick={onDismiss}>
        <X size={15} />
      </button>
    </div>
  )
}

export default Toast
