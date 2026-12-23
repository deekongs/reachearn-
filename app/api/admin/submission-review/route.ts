import { NextResponse } from 'next/server'
import { currentUser, newId } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(req: Request) {
  const user = await currentUser()

  if (!user) {
    return NextResponse.json(
      { error: 'Log in first.' },
      { status: 401 }
    )
  }

  const b = await req.json().catch(() => ({}))
  const decision = String(b.decision || '')
  const note = String(b.note || '').trim()

  if (!['APPROVED', 'REJECTED'].includes(decision)) {
    return NextResponse.json(
      { error: 'Invalid decision.' },
      { status: 400 }
    )
  }

  if (decision === 'REJECTED' && note.length < 3) {
    return NextResponse.json(
      { error: 'Tell the member why it was rejected.' },
      { status: 400 }
    )
  }

  const sub: any = await (db as any).submission.findUnique({
    where: { id: String(b.id || '') },
    include: { campaign: true }
  })

  if (!sub) {
    return NextResponse.json(
      { error: 'Submission not found.' },
      { status: 404 }
    )
  }

  if (sub.userId === user.id) {
    return NextResponse.json(
      { error: 'You cannot review your own submission.' },
      { status: 403 }
    )
  }

  const isAdmin =
    user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'

  if (!isAdmin && sub.campaign.ownerId !== user.id) {
    return NextResponse.json(
      { error: 'Only the campaign owner or admin can review.' },
      { status: 403 }
    )
  }

  if (
    decision === 'APPROVED' &&
    sub.userId === sub.campaign.ownerId
  ) {
    return NextResponse.json(
      {
        error:
          'A campaign creator cannot earn from their own campaign.'
      },
      { status: 403 }
    )
  }

  if (sub.status !== 'PENDING') {
    return NextResponse.json(
      { error: 'Already reviewed.' },
      { status: 409 }
    )
  }

  const upd = {
    status: decision,
    reviewerNote: note || null,
    reviewedAt: new Date()
  }

  await (db as any).submission.update({
    where: { id: sub.id },
    data: upd
  })

  let earning = null

  if (decision === 'APPROVED') {
    const existingEarning = await (db as any).earning.findFirst({
      where: { submissionId: sub.id }
    })

    if (!existingEarning) {
      const edata = {
        id: newId(),
        userId: sub.userId,
        campaignId: sub.campaignId,
        submissionId: sub.id,
        amountNgn: sub.campaign.rewardAmountNgn || 0,
        status: 'RECORDED',
        createdAt: new Date()
      }

      earning = await (db as any).earning.create({
        data: edata
      })
    } else {
      earning = existingEarning
    }
  }

  const msg = {
    id: newId(),
    userId: sub.userId,
    type: 'EARNING',
    title: 'Submission ' + decision.toLowerCase(),
    body:
      'Your submission for "' +
      sub.campaign.title +
      '" was ' +
      decision.toLowerCase() +
      '.' +
      (earning && earning.amountNgn
        ? ' NGN ' +
          earning.amountNgn.toLocaleString() +
          ' recorded as earnings.'
        : '') +
      (note ? ' ' + note : ''),
    createdAt: new Date()
  }

  await db.notification.create({ data: msg })

  const log = {
    id: newId(),
    actorId: user.id,
    action: 'SUBMISSION_' + decision,
    entity: 'Submission',
    entityId: sub.id,
    meta: 'reviewerNote:' + (note || '-'),
    createdAt: new Date()
  }

  await db.auditLog.create({ data: log })

  return NextResponse.json({ ok: true })
}
