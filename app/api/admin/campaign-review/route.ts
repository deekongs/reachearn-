import { NextResponse } from 'next/server'
import { currentUser, newId } from '@/lib/auth'
import { db } from '@/lib/db'

// Allowed status transitions. Anything else is rejected server-side,
// even if a stale page or direct API call requests it.
const TRANSITIONS: Record<string, string[]> = {
  SUBMITTED: ['APPROVED', 'INFO_REQUESTED', 'REJECTED'],
  PENDING: ['APPROVED', 'INFO_REQUESTED', 'REJECTED'],
  UNDER_REVIEW: ['APPROVED', 'INFO_REQUESTED', 'REJECTED'],
  INFO_REQUESTED: ['REJECTED'],
  APPROVED: ['PAUSED', 'SUSPENDED'],
  PAUSED: ['APPROVED', 'SUSPENDED'],
  SUSPENDED: ['APPROVED'],
  REJECTED: [],
  DRAFT: [],
}
const NOTE_REQUIRED = ['INFO_REQUESTED', 'REJECTED', 'SUSPENDED']

export async function POST(req: Request) {
  const user = await currentUser()
  if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN'))
    return NextResponse.json({ error: 'Admin only.' }, { status: 403 })

  const b = await req.json().catch(() => ({}))
  const decision = String(b.decision || '')
  const note = String(b.note || '').trim()

  const existing = await (db as any).campaign.findUnique({ where: { id: String(b.id || '') } })
  if (!existing) return NextResponse.json({ error: 'Campaign not found.' }, { status: 404 })
  if (existing.ownerId === user.id)
    return NextResponse.json({ error: 'You cannot review your own campaign.' }, { status: 403 })
  if (!(TRANSITIONS[existing.status] || []).includes(decision))
    return NextResponse.json(
      { error: 'A campaign that is ' + existing.status + ' cannot be moved to ' + decision + '.' },
      { status: 409 },
    )
  if (NOTE_REQUIRED.includes(decision) && note.length < 5)
    return NextResponse.json({ error: 'Please give the advertiser a short reason.' }, { status: 400 })

  const c = await (db as any).campaign.update({
    where: { id: existing.id },
    data: { status: decision, reviewerNote: note || null, updatedAt: new Date() },
  })
  await db.auditLog.create({ data: { id: newId(), actorId: user.id, action: 'campaign_' + decision.toLowerCase(), entity: 'Campaign', entityId: c.id, metadata: { note, from: existing.status } } })
  await db.notification.create({ data: { id: newId(), userId: c.ownerId, title: 'Campaign update', body: c.title + ' is now ' + decision + '.' + (note ? ' ' + note : '') } })
  return NextResponse.json({ ok: true })
}
