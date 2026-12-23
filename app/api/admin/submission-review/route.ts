import { NextResponse } from 'next/server'
import { currentUser, newId } from '@/lib/auth'
import { db } from '@/lib/db'
import { addLedger } from '@/lib/wallet'

export async function POST(req: Request) {
  const user: any = await currentUser()
  if (!user) return NextResponse.json({ error: 'Log in first.' }, { status: 401 })
  const b = await req.json().catch(() => ({}))
  const decision = String(b.decision || '')
  const note = String(b.note || '').trim()
  if (!['APPROVED', 'REJECTED'].includes(decision))
    return NextResponse.json({ error: 'Invalid decision.' }, { status: 400 })
  if (decision === 'REJECTED' && note.length < 3)
    return NextResponse.json({ error: 'Tell the member why it was rejected.' }, { status: 400 })
  const sub = await (db as any).submission.findUnique({
    where: { id: String(b.id || '') },
    include: { campaign: true },
  })
  if (!sub) return NextResponse.json({ error: 'Submission not found.' }, { status: 404 })
  const isAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'
  if (!isAdmin && sub.campaign.ownerId !== user.id)
    return NextResponse.json({ error: 'Only the campaign owner or admin can review.' }, { status: 403 })
  if (sub.userId === user.id)
    return NextResponse.json({ error: 'You cannot review your own submission.' }, { status: 403 })
  if (sub.status === decision) return NextResponse.json({ ok: true, alreadyReviewed: true })
  if (sub.status !== 'PENDING')
    return NextResponse.json({ error: 'Already reviewed as ' + sub.status.toLowerCase() + '.' }, { status: 409 })
  await (db as any).submission.update({
    where: { id: sub.id },
    data: { status: decision, reviewerNote: note || null, reviewedAt: new Date() },
  })
  let earning: any = null
  if (decision === 'APPROVED') {
    earning = await (db as any).earning.findFirst({ where: { submissionId: sub.id } }).catch(() => null)
    if (!earning) {
      const e: any = {
        id: newId(),
        campaignId: sub.campaignId,
        submissionId: sub.id,
        amountNgn: sub.campaign.rewardAmountNgn || 0,
        status: 'RECORDED',
      }
      e.userId = sub.userId
      earning = await (db as any).earning.create({ data: e })
    }
    if (earning && earning.amountNgn > 0)
      await addLedger(sub.userId, 'EARNING', earning.amountNgn, 'earning-' + earning.id, 'Earning from "' + sub.campaign.title + '"', earning.id).catch(() => null)
  }
  try {
    const n: any = {
      id: newId(),
      title: 'Submission ' + decision.toLowerCase(),
      body:
        'Your submission for "' + sub.campaign.title + '" was ' + decision.toLowerCase() + '.' +
        (earning && earning.amountNgn ? ' ₦' + earning.amountNgn.toLocaleString() + ' recorded as earnings.' : '') +
        (note ? ' ' + note : ''),
    }
    n.userId = sub.userId
    await db.notification.create({ data: n })
  } catch (e) {}
  return NextResponse.json({ ok: true })
}
