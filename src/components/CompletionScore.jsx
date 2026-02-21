import './CompletionScore.css'

export default function CompletionScore({ completed, total }) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <div className="completion-score">
      <div className="completion-score-circle">
        <svg viewBox="0 0 36 36" className="completion-progress">
          <path
            className="completion-bg"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
          <path
            className="completion-fill"
            strokeDasharray={`${pct}, 100`}
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
        </svg>
        <span className="completion-pct">{pct}%</span>
      </div>
      <div className="completion-label">
        <span className="completion-value">{completed}/{total}</span>
        <span className="completion-text">tasks done</span>
      </div>
    </div>
  )
}
