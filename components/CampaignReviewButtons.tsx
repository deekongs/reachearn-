'use client'
import { useState } from 'react'
import Loader from './Loader'

type Action = { decision: string; label: string; primary?: boolean; danger?: boolean; needsNote?: boolean; confirm?: string }

// Only the transitions that make sense for each status are offered.
// The server enforces the same map, so this is not just cosmetic.
const ACTIONS: Record<string, Action[]> = {
  SUBMITTED: [
    { decision: 'APPROVED', label: 'Approve', primary: true },
    { decision: 'INFO_REQUESTED', label: 'Request info', needsNote: true },
    { decision: 'REJECTED', label: 'Reject', danger: true, needsNote: true },
  ],
  PENDING: [
    { decision: 'APPROVED', label: 'Approve', primary: true },
    { decision: 'INFO_REQUESTED', label: 'Request info', needsNote: true },
    { decision: 'REJECTED', label: 'Reject', danger: true, needsNote: true },
  ],
  UNDER_REVIEW: [
    { decision: 'APPROVED', label: 'Approve', primary: true },
    { decision: 'INFO_REQUESTED', label: 'Request info', needsNote: true },
    { decision: 'REJECTED', label: 'Reject', danger: true, needsNote: true },
  ],
  INFO_REQUESTED: [
    { decision: 'REJECTED', label: 'Reject', danger: true, needsNote: true },
  ],
  APPROVED: [
    { decision: 'PAUSED', label: 'Pause', confirm: 'Pause this live campaign? Members will no longer be able to join it.' },
    { decision: 'SUSPENDED', label: 'Suspend', danger: true, needsNote: true },
  ],
  PAUSED: [
    { decision: 'APPROVED', label: 'Resume', primary: true },
    { decision: 'SUSPENDED', label: 'Suspend', danger: true, needsNote: true },
  ],
  SUSPENDED: [
    { decision: 'APPROVED', label: 'Reinstate', primary: true, confirm: 'Reinstate this campaign? It will go live in the marketplace again.' },
  ],
  REJECTED: [],
  DRAFT: [],
}

const STATE_LABEL: Record<string, string> = {
  APPROVED: '✓ Approved',
  INFO_REQUESTED: 'Awaiting advertiser',
  REJECTED: 'Rejected',
  DRAFT: 'Not submitted',
  PAUSED: 'Paused',
  SUSPENDED: 'Suspended',
}

const NOTE_PROMPT: Record<string, string> = {
  INFO_REQUESTED: 'What information do you need from the advertiser?',
  REJECTED: 'Why is this campaign being rejected? The advertiser will see this.',
  SUSPENDED: 'Why is this campaign being suspended? The advertiser will see this.',
}

export default function CampaignReviewButtons({ id, status }: { id: string; status: string }) {
  const [busy, setBusy] = useState('')
  const [asking, setAsking] = useState('')
  const [note, setNote] = useState('')
  const actions = ACTIONS[status] ?? []

  async function act(action: Action) {
    if (busy) return
    if (action.needsNote && asking !== action.decision) { setAsking(action.decision); return }
    if (action.needsNote && note.trim().length < 5) { alert('Please write a short note for the advertiser.'); return }
    if (action.confirm && !window.confirm(action.confirm)) return
    setBusy(action.decision)
    const r = await fetch('/api/admin/campaign-review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, decision: action.decision, note }),
    })
    if (r.ok) { window.location.reload(); return }
    const data = await r.json().catch(() => ({}))
    setBusy('')
    alert(data.error || 'Action failed.')
  }

  if (asking) {
    const action = actions.find(a => a.decision === asking)!
    return (
      <span style={{ display: 'block', minWidth: 220 }}>
        <textarea className="input" rows={3} placeholder={NOTE_PROMPT[asking]} value={note} onChange={e => setNote(e.target.value)} />
        <span style={{ display: 'flex', gap: 6 }}>
          <button className={action.danger ? 'btn danger' : 'btn'} disabled={!!busy} style={{ padding: '7px 12px', fontSize: 13 }} onClick={() => act(action)}>
            {busy ? <Loader /> : 'Confirm ' + action.label.toLowerCase()}
          </button>
          <button className="btn secondary" disabled={!!busy} style={{ padding: '7px 12px', fontSize: 13 }} onClick={() => { setAsking(''); setNote('') }}>Cancel</button>
        </span>
      </span>
    )
  }

  return (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
      {STATE_LABEL[status] && (
        <button className="btn secondary" disabled aria-disabled="true" title={'Current status: ' + status}
          style={{ padding: '7px 12px', fontSize: 13, opacity: .55, cursor: 'not-allowed', filter: 'grayscale(1)' }}>
          {STATE_LABEL[status]}
        </button>
      )}
      {actions.map(action => (
        <button key={action.decision} disabled={!!busy}
          className={action.primary ? 'btn' : action.danger ? 'btn danger' : 'btn secondary'}
          style={{ padding: '7px 12px', fontSize: 13 }}
          onClick={() => act(action)}>
          {busy === action.decision ? <Loader /> : action.label}
        </button>
      ))}
      {status === 'REJECTED' && <span className="muted" style={{ fontSize: 12 }}>Advertiser may edit and resubmit</span>}
      {status === 'INFO_REQUESTED' && <span className="muted" style={{ fontSize: 12 }}>Waiting for the advertiser to update and resubmit</span>}
    </span>
  )
}
