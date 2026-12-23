import { NextResponse } from 'next/server'
import { currentUser, newId, inviteCode } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(req: Request) {
  const user: any = await currentUser()

  if (!user) {
    return NextResponse.json({ error: 'Log in first.' }, { status: 401 })
  }

  if (!user.emailVerifiedAt) {
    return NextResponse.json(
      { error: 'Verify your email before joining campaigns.' },
      { status: 403 }
    )
  }

  const b = await req.json().catch(() => ({}))

  const campaign = await (db as any).campaign.findUnique({
    where: { id: String(b.campaignId || '') }
  })

  if (!campaign || campaign.status !== 'APPROVED') {
    return NextResponse.json(
      { error: 'Campaign not available.' },
      { status: 404 }
    )
  }

  if (campaign.ownerId === user.id) {
    return NextResponse.json(
      { error: 'You cannot join your own campaign.' },
      { status: 403 }
    )
  }

  const now = new Date()

  if (now < campaign.startDate || now > campaign.endDate) {
    return NextResponse.json(
      { error: 'Campaign is not running now.' },
      { status: 400 }
    )
  }

  if (
    campaign.eligibilityLevel === 'id_verified' &&
    user.role === 'MEMBER'
  ) {
    return NextResponse.json(
      { error: 'This campaign requires ID verification.' },
      { status: 403 }
    )
  }

  const existing = await (db as any).participation.findUnique({
    where: {
      campaignId_userId: {
        campaignId: campaign.id,
        userId: user.id
      }
    }
  })

  if (existing) {
    return NextResponse.json({
      ok: true,
      referralCode: existing.referralCode
    })
  }

  if (campaign.maxParticipants) {
    const count = await (db as any).participation.count({
      where: { campaignId: campaign.id }
    })

    if (count >= campaign.maxParticipants) {
      return NextResponse.json(
        { error: 'All participant slots are filled.' },
        { status: 409 }
      )
    }
  }

  const p = await (db as any).participation.create({
    data: {
      id: newId(),
      campaignId: campaign.id,
      userId: user.id,
      referralCode: inviteCode(),
      createdAt: new Date()
    }
  })

  await db.notification.create({
    data: {
      id: newId(),
      userId: user.id,
      title: 'You joined a campaign',
      body: campaign.title + '. Referral code: ' + p.referralCode
    }
  })

  return NextResponse.json({
    ok: true,
    referralCode: p.referralCode
  })
}
