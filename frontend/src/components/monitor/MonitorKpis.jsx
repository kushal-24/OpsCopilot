/**
 * MonitorKpis — AI request telemetry as one ruled strip: label, large figure, supporting line.
 */
export default function MonitorKpis({ summary, isLoading }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border rounded-card overflow-hidden animate-fade-in-up">
        {[1, 2, 3, 4].map((idx) => (
          <div key={idx} className="bg-surface p-5 animate-pulse space-y-3">
            <div className="h-3 bg-surface-2 rounded w-1/2" />
            <div className="h-8 bg-surface-2 rounded w-3/4" />
            <div className="h-3 bg-surface-2 rounded w-2/3" />
          </div>
        ))}
      </div>
    )
  }

  const {
    totalRequests = 0,
    avgLatencyMs = 0,
    totalCost = 0,
    errorRate = 0,
  } = summary || {}

  const formatCost = (val) => {
    if (!val || val === 0) return '$0.0000'
    if (val < 0.01) return `$${val.toFixed(5)}`
    return `$${val.toFixed(4)}`
  }

  const cards = [
    {
      id: 'requests',
      title: 'Total AI requests',
      value: totalRequests.toLocaleString(),
      subtext: 'Copilot questions answered',
      tone: 'text-text',
    },
    {
      id: 'latency',
      title: 'Average latency',
      value: `${avgLatencyMs} ms`,
      subtext: avgLatencyMs < 2000 ? `${(avgLatencyMs / 1000).toFixed(2)}s per request` : 'Higher latency observed',
      tone: avgLatencyMs < 2000 ? 'text-text' : 'text-warning',
    },
    {
      id: 'cost',
      title: 'Estimated cost',
      value: formatCost(totalCost),
      subtext: 'Gemini token usage, USD',
      tone: 'text-text',
    },
    {
      id: 'errorRate',
      title: 'Error rate',
      value: `${errorRate}%`,
      subtext: errorRate === 0 ? 'No failures recorded' : 'Includes failed requests',
      tone: errorRate > 0 ? 'text-danger' : 'text-text',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border rounded-card overflow-hidden">
      {cards.map((card, idx) => (
        <div key={card.id} className={`bg-surface p-5 sm:p-6 animate-fade-in-up reveal-delay-${idx + 1}`}>
          <span className="text-xs font-medium text-muted block mb-2">{card.title}</span>
          <h3 className={`font-head text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums truncate ${card.tone}`}>
            {card.value}
          </h3>
          <p className="text-xs text-muted mt-1.5 truncate">{card.subtext}</p>
        </div>
      ))}
    </div>
  )
}
