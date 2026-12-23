import { NextResponse } from 'next/server'
import { currentUser, newId } from '@/lib/auth'
import { db } from '@/lib/db'
import { addLedger } from '@/lib/wallet'
export async function POST(req: Request) {
  const user: any = await currentUser()
  if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN'))
    return NextResponse.json({ error: 'Admin only.' }, { status: 403 })
  const b = await req.json().catch(() => ({}))
  const decision = String(b.decision || '')
  const note = String(b.note || '').trim()
  if (!['PAID', 'REJECTED'].includes(decision))
    return NextResponse.json({ error: 'Invalid decision.' }, { status: 400 })
  if (decision === 'REJECTED' && note.length < 3)
    return NextResponse.json({ error: 'Tell the member why it was rejected.' }, { status: 400 })
  const w = await (db as any).withdrawal.findUnique({ where: { id: String(b.id || '') } })
  if (!w) return NextResponse.json({ error: 'Withdrawal not found.' }, { status: 404 })
  if (w.status !== 'PENDING')
    return NextResponse.json({ error: 'Already processed as ' + w.status.toLowerCase() + '.' }, { status: 409 })
  await (db as any).withdrawal.update({ where: { id: w.id }, data: { status: decision, reviewerNote: note || null, reviewedById: user.id, reviewedAt: new Date() } })
  if (decision === 'REJECTED')
    await addLedger(w.userId, 'WITHDRAWAL_REFUND', w.amountNgn, 'wd-refund-' + w.id, 'Withdrawal rejected and refunded. ' + note, w.id)
  const n: any = { id: newId(), title: 'Withdrawal ' + decision.toLowerCase(),
    body: decision === 'PAID'
      ? '₦' + w.netNgn.toLocaleString() + ' has been sent to your ' + w.bankName + ' account ending ' + w.accountNumber.slice(-4) + '.'
      : 'Your withdrawal of ₦' + w.amountNgn.toLocaleString() + ' was rejected and refunded to your wallet. ' + note }
  n['userId'] = w.userId
  await db.notification.create({ data: n }).catch(() => null)
  const a: any = { id: newId(), action: 'withdrawal_' + decision.toLowerCase(), entity: 'Withdrawal', entityId: w.id, metadata: { note, amountNgn: w.amountNgn, feeNgn: w.feeNgn } }
  a['actorId'] = user.id
  await db.auditLog.create({ data: a }).catch(() => null)
  return NextResponse.json({ ok: true })
}
