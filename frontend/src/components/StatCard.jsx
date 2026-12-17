function StatCard({ label, value, detail, icon: Icon, tone, loading }) {
  return (
    <article className="stat-card">
      <div className="stat-topline">
        <span className="stat-label">{label}</span>
        <span className={`stat-icon ${tone}`}><Icon size={16} strokeWidth={2} /></span>
      </div>
      {loading ? (
        <div className="stat-loading" aria-label={`Loading ${label}`} />
      ) : (
        <div className="stat-value">{value}</div>
      )}
      <span className="stat-detail">{detail}</span>
    </article>
  )
}

export default StatCard
