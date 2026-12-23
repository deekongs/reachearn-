import { NextResponse } from 'next/server'
import { currentUser, newId } from '@/lib/auth'
import { db } from '@/lib/db'
import { platformForLink } from '@/lib/platforms'

export async function POST(req: Request) {
  const user = await currentUser()

  if (!user) {
    return NextResponse.json(
      { error: 'Log in first.' },
      { status: 401 }
    )
  }

  const b = await req.json().catch(() => ({}))

  const campaignId = String(b.campaignId || '')
  const note = String(b.note || '').trim()
  const linkUrl = String(b.linkUrl || '').trim()
  const imageData = String(b.imageData || '')

  const participation: any = await (db as any).participation.findFirst({
    where: {
      campaignId,
      userId: user.id
    },
    include: {
      campaign: true
    }
  })

  if (!participation) {
    return NextResponse.json(
      { error: 'Join this campaign before submitting completion.' },
      { status: 403 }
    )
  }

  if (participation.campaign.ownerId === user.id) {
    return NextResponse.json(
      { error: 'You cannot submit completion for your own campaign.' },
      { status: 403 }
    )
  }

  if (!linkUrl && !imageData) {
    return NextResponse.json(
      { error: 'Add a supported link or upload a screenshot image.' },
      { status: 400 }
    )
  }

  let platform = null

  if (linkUrl) {
    platform = platformForLink(linkUrl)

    if (!platform) {
      return NextResponse.json(
        {
          error:
            'Unsupported link. Use Facebook, X, YouTube, LinkedIn, TikTok, 【entity-Audiomack¦canonical_name=Audiomack】, 【entity-WhatsApp¦canonical_name=WhatsApp】, Telegram or 【entity-Instagram¦canonical_name=Instagram】.'
        },
        { status: 400 }
      )
    }
  }

  if (
    imageData &&
    (!imageData.startsWith('data:') ||
      !imageData.includes(';base64,') ||
      imageData.length > 2600000)
  ) {
    return NextResponse.json(
      { error: 'Image is too large. Use a smaller screenshot.' },
      { status: 400 }
    )
  }

  const existing = await (db as any).submission.findFirst({
    where: {
      campaignId,
      userId: user.id,
      status: {
        in: ['PENDING', 'APPROVED']
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  })

  if (existing?.status === 'PENDING') {
    return NextResponse.json(
      {
        error:
          'You have already submitted this campaign. Check your submission record.',
        code: 'ALREADY_SUBMITTED',
        redirectTo: '/dashboard?section=submissions'
      },
      { status: 409 }
    )
  }

  if (existing?.status === 'APPROVED') {
    return NextResponse.json(
      {
        error:
          'Your submission for this campaign has already been approved.',
        code: 'ALREADY_APPROVED',
        redirectTo: '/dashboard?section=submissions'
      },
      { status: 409 }
    )
  }

  const data = {
    id: newId(),
    campaignId,
    userId: user.id,
    linkUrl: linkUrl || null,
    platform,
    imageData: imageData || null,
    note: note || null,
    status: 'PENDING',
    createdAt: new Date()
  }

  const sub = await (db as any).submission.create({ data })

  const ownerId = participation.campaign.ownerId

  const admins = await db.user.findMany({
    where: {
      role: {
        in: ['ADMIN', 'SUPER_ADMIN']
      }
    }
  })

  const targets = [
    ...new Set([ownerId, ...admins.map(a => a.id)])
  ].filter(id => id !== user.id)

  for (const id of targets) {
    const notif = {
      id: newId(),
      userId: id,
      type: 'SUBMISSION',
      title: 'New completion submission',
      body:
        'A member submitted completion for "' +
        participation.campaign.title +
        '".',
      createdAt: new Date()
    }

    await db.notification.create({ data: notif })
  }

  return NextResponse.json({
    ok: true,
    id: sub.id,
    platform
  })
}
