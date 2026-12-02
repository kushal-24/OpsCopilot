import { useState } from 'react'
import { CheckCircle2, AlertCircle, ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react'

/**
 * MonitorLogTable — Paginated, status-filterable AI request log. Click a row to see
 * the full question, any error, and every tool the copilot called (including SOP lookups).
 */
export default function MonitorLogTable({
  requestLog,
  page,
  statusFilter,
  onPageChange,
  onStatusFilterChange,
  isLoading,
}) {
  const [expandedRow, setExpandedRow] = useState(null)

  const { rows = [], total = 0, totalPages = 1 } = requestLog || {}

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A'
    const date = new Date(dateStr)
    return date.toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  const formatCost = (cost) => {
    if (!cost || cost === 0) return '$0.0000'
    return `$${cost.toFixed(5)}`
  }

  const parseToolCalls = (toolCalls) => {
    if (!toolCalls) return []
    if (Array.isArray(toolCalls)) return toolCalls
    try {
      return JSON.parse(toolCalls)
    } catch {
      return []
    }
  }

  const toolName = (tc) => tc.tool || tc.name

  return (
    <div className="rounded-card border border-border bg-surface p-3.5 sm:p-6 space-y-4 animate-fade-in-up">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
        <div>
          <h3 className="font-head text-base font-semibold text-text tracking-tight">
            Request log
          </h3>
          <p className="text-xs text-muted mt-0.5">Your questions, with latency, token counts, cost and the tools used</p>
        </div>

        {/* Status Filter Buttons */}
        <div className="flex items-center gap-1.5 p-1 rounded-card bg-surface-2 border border-border/60 self-start sm:self-auto text-xs font-medium">
          {[
            { id: 'all', label: 'All requests' },
            { id: 'success', label: 'Success' },
            { id: 'error', label: 'Errors' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => onStatusFilterChange(tab.id)}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-primary text-white font-semibold'
                  : 'text-muted hover:text-text'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Log Table */}
      {isLoading ? (
        <div className="space-y-3 py-4 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-surface-2/60 rounded" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="py-12 text-center text-xs text-muted">
          No requests match the selected filter. Ask the copilot a question and it will appear here.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 text-muted text-xs font-semibold">
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3">Question</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Latency</th>
                <th className="py-2.5 px-3 text-right">Tokens in / out</th>
                <th className="py-2.5 px-3 text-right">Cost</th>
                <th className="py-2.5 px-3">Tools used</th>
                <th className="py-2.5 px-1 w-6" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {rows.map((row) => {
                const tools = parseToolCalls(row.toolCalls)
                const isExpanded = expandedRow === row.id

                return [
                  <tr
                    key={row.id}
                    onClick={() => setExpandedRow(isExpanded ? null : row.id)}
                    aria-expanded={isExpanded}
                    className="hover:bg-surface-2/50 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-3 font-mono text-[11px] text-muted whitespace-nowrap">
                      {formatDate(row.createdAt)}
                    </td>
                    <td className="py-3 px-3 font-medium text-text max-w-[220px] sm:max-w-xs truncate" title={row.question}>
                      {row.question}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {row.success ? (
                        <span className="px-2 py-0.5 rounded-pill bg-success/10 text-success border border-success/30 text-[10px] font-medium inline-flex items-center gap-1">
                          <CheckCircle2 size={11} /> Success
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-pill bg-danger/10 text-danger border border-danger/30 text-[10px] font-medium inline-flex items-center gap-1">
                          <AlertCircle size={11} /> Error
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-text whitespace-nowrap">
                      {row.latencyMs ? `${row.latencyMs} ms` : '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-muted whitespace-nowrap">
                      {row.inputTokens ?? 0} / {row.outputTokens ?? 0}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-text whitespace-nowrap">
                      {formatCost(row.estimatedCost)}
                    </td>
                    <td className="py-3 px-3 text-muted max-w-[200px] truncate" title={tools.map(toolName).join(', ')}>
                      {tools.length > 0 ? (
                        tools.map(toolName).join(', ')
                      ) : (
                        <span className="text-[11px]">None</span>
                      )}
                    </td>
                    <td className="py-3 px-1 text-muted">
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </td>
                  </tr>,

                  isExpanded && (
                    <tr key={`${row.id}-detail`} className="bg-surface-2/40">
                      <td colSpan={8} className="px-4 py-4 space-y-3 text-xs">
                        <div>
                          <span className="text-muted block mb-0.5">Question</span>
                          <p className="text-text whitespace-pre-wrap break-words">{row.question}</p>
                        </div>

                        {row.error && (
                          <div>
                            <span className="text-danger block mb-0.5">Error</span>
                            <p className="text-danger whitespace-pre-wrap break-words">{row.error}</p>
                          </div>
                        )}

                        <div className="space-y-2">
                          <span className="text-muted block">
                            {tools.length > 0 ? `Tools called (${tools.length})` : 'No tools were called for this request'}
                          </span>

                          {tools.map((tc, idx) => (
                            <div key={idx} className="p-3 rounded-card bg-surface border border-border/60 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono font-semibold text-primary">{toolName(tc)}</span>
                                {tc.error ? (
                                  <span className="text-danger text-[11px]">Failed</span>
                                ) : (
                                  <span className="text-success text-[11px]">Executed</span>
                                )}
                              </div>

                              {tc.args && Object.keys(tc.args).length > 0 && (
                                <code className="block bg-surface-2 p-1.5 rounded text-[11px] text-text overflow-x-auto">
                                  {JSON.stringify(tc.args)}
                                </code>
                              )}

                              {tc.error && <p className="text-danger text-[11px]">{tc.error}</p>}

                              {toolName(tc) === 'search_docs' && tc.result && (
                                tc.result.matches?.length > 0 ? (
                                  <ul className="space-y-1">
                                    {tc.result.matches.map((m, i) => (
                                      <li key={i} className="flex items-center justify-between gap-2 text-[11px]">
                                        <span className="text-text truncate">{m.source} · {m.section}</span>
                                        <span className="text-muted shrink-0">distance {m.distance}</span>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="text-muted text-[11px]">{tc.result.note || 'No relevant SOP passages found.'}</p>
                                )
                              )}
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ),
                ]
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-border/60 text-xs text-muted">
        <span className="font-mono text-[11px]">
          Showing {rows.length} of {total} requests
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page <= 1 || isLoading}
            className="p-1.5 rounded-card bg-surface-2 border border-border text-text hover:bg-surface transition-colors cursor-pointer disabled:opacity-40"
            title="Previous Page"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="font-mono text-[11px]">
            Page {page} of {totalPages || 1}
          </span>
          <button
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages || isLoading}
            className="p-1.5 rounded-card bg-surface-2 border border-border text-text hover:bg-surface transition-colors cursor-pointer disabled:opacity-40"
            title="Next Page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
