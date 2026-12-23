import { NextResponse } from 'next/server'
import { currentUser, newId } from '@/lib/auth'
import { db } from '@/lib/db'
import { platformForLink } from '@/lib/platforms'

export async function POST(req: Request) {
  const user: any = await currentUser()
  if (!user) return NextResponse.json({ error: 'Log in first.' }, { status: 401 })
  const b = await req.json().catch(() => ({}))
  const campaignId = String(b.campaignId || '')
  const note = String(b.note || '').trim()
  const linkUrl = String(b.linkUrl || '').trim()
  const imageData = String(b.imageData || '')
  const participation = await (db as any).participation.findFirst({
    where: { campaignId, userId: user.id },
    include: { campaign: true },
  })
  if (!participation)
    return NextResponse.json({ error: 'Join this campaign before submitting completion.' }, { status: 403 })
  if (participation.campaign.ownerId === user.id)
    return NextResponse.json({ error: 'You cannot submit completion for your own campaign.' }, { status: 403 })
  if (!linkUrl && !imageData)
    return NextResponse.json({ error: 'Add a supported link or upload a screenshot image.' }, { status: 400 })
  let platform = null
  if (linkUrl) {
    platform = platformForLink(linkUrl)
    if (!platform)
      return NextResponse.json(
        { error: 'Unsupported link. Use Facebook, X, YouTube, LinkedIn, TikTok, Audiomack, WhatsApp, Telegram or Instagram.' },
        { status: 400 }
      )
  }
  if (imageData && (!imageData.startsWith('data:image/') || imageData.length > 2500000))
    return NextResponse.json({ error: 'Image is too large. Use a smaller screenshot.' }, { status: 400 })
  const pending = await (db as any).submission.findFirst({
    where: { campaignId, userId: user.id, status: 'PENDING' },
  })
  if (pending) return NextResponse.json({ ok: true, alreadySubmitted: true, id: pending.id })
  const data: any = { id: newId(), campaignId, linkUrl: linkUrl || null, platform, imageData: imageData || null, note: note || null, status: 'PENDING' }
  data.userId = user.id
  const sub = await (db as any).submission.create({ data })
  try {
    const admins = await db.user.findMany({ where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } } })
    const targets = [...new Set([participation.campaign.ownerId, ...admins.map((a: any) => a.id)])].filter(
      (id) => id !== user.id
    )
    await Promise.allSettled(
      targets.map((id) => {
        const n: any = { id: newId(), title: 'New submission', body: 'A member submitted completion for "' + participation.campaign.title + '".' }
        n.userId = id
        return db.notification.create({ data: n })
      })
    )
  } catch (e) {}
  return NextResponse.json({ ok: true, id: sub.id, platform })
}
