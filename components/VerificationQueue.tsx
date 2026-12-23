'use client'
import { useEffect, useState } from 'react'
import ReviewButtons from './ReviewButtons'
function nameMatch(a: string, b: string) {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean)
  const A = norm(a || ''), B = norm(b || '')
  if (!A.length || !B.length) return null
  const shared = A.filter(w => B.includes(w)).length
  return shared >= Math.min(2, A.length, B.length)
}
export default function VerificationQueue({ items }: { items: any[] }) {
  const [view, setView] = useState<any>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setView(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  if (!items.length) return <div className="vq-empty">🎉 Nothing pending. Every verification has been reviewed.</div>
  return <div className="vq-list">
    {items.map(v => {
      const p = v.profile || {}
      const masked = p.idLast4 ? ((p.idFirst3 || '•••') + ' •••• ' + p.idLast4) : 'Not submitted'
      const match = nameMatch(v.accountName, p.idName)
      return <article className="vq-card" key={v.id}>
        <div className="vq-photo">
          {p.idImageData
            ? <button type="button" className="vq-thumb" onClick={() => setView(v)} aria-label="View ID photo">
                <img src={p.idImageData} alt="ID document" /><span>🔍 Tap to enlarge</span></button>
            : <div className="vq-nophoto">🪪<b>No ID photo</b><small>Submitted before the photo rule. Ask the member to re-save their profile with a photo.</small></div>}
        </div>
        <div className="vq-body">
          <div className="vq-top">
            <div><h3>{v.accountName || v.email}</h3><p className="muted">{v.email}</p></div>
            <span className="badge">{v.step}</span>
          </div>
          <dl className="vq-grid">
            <div><dt>ID type</dt><dd>{p.idType || '—'}</dd></div>
            <div><dt>ID number</dt><dd className="vq-mono">{masked}{p.idLast4 && !p.idFirst3 && <small className="vq-warn"> (first 3 not on file, older submission)</small>}</dd></div>
            <div><dt>Account name</dt><dd>{v.accountName || '—'}</dd></div>
            <div><dt>Name on ID</dt><dd>{p.idName || '—'} {match === true && <span className="vq-ok">✓ tallies</span>}{match === false && <span className="vq-bad">✗ check names</span>}</dd></div>
            <div><dt>Phone</dt><dd>{p.phone || '—'}</dd></div>
            <div><dt>Submitted</dt><dd>{v.submittedAt}</dd></div>
          </dl>
          <div className="vq-actions"><ReviewButtons kind="verification" id={v.id} /></div>
        </div>
      </article>
    })}
    {view && <div className="vq-lightbox" onClick={() => setView(null)}>
      <div className="vq-lightbox-inner" onClick={e => e.stopPropagation()}>
        <div className="vq-lightbox-head">
          <b>{view.profile?.idType} — {view.accountName || view.email}</b>
          <button type="button" className="btn secondary" onClick={() => setView(null)}>✕ Close</button>
        </div>
        <img src={view.profile.idImageData} alt="ID document enlarged" />
        <p className="muted">Name on ID: <b>{view.profile?.idName || '—'}</b> · Number: <b>{(view.profile?.idFirst3 || '•••')} •••• {view.profile?.idLast4}</b></p>
      </div>
    </div>}
  </div>
}
