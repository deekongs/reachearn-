import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
const ID_TYPES = ['NIN', "Voter's card", 'International passport']
export async function POST(req: Request) {
  const user: any = await currentUser()
  if (!user) return NextResponse.json({ error: 'Log in first.' }, { status: 401 })
  const b = await req.json().catch(() => ({}))
  const displayName = String(b.displayName || '').trim()
  const phone = String(b.phone || '').trim()
  if (displayName.length < 2 || phone.length < 7)
    return NextResponse.json({ error: 'Enter your name and phone.' }, { status: 400 })
  const channels = Array.isArray(b.channels) ? b.channels.map(String).slice(0, 8) : []
  let idType = String(b.idType || '').trim()
  if (idType === 'Voter card') idType = "Voter's card"
  if (!ID_TYPES.includes(idType))
    return NextResponse.json({ error: 'Choose NIN, Voter\'s card or International passport.' }, { status: 400 })
  const idName = String(b.idName || '').trim()
  const rawNumber = String(b.idNumber || '').trim().toUpperCase()
  const idNumber = idType === 'NIN' ? rawNumber.replace(/\D/g, '') : rawNumber.replace(/[^A-Z0-9]/g, '')
  const idImage = String(b.idImage || '')
  const profile: any = user.profile || {}
  const sameType = profile.idType === idType || (profile.idType === 'Voter card' && idType === "Voter's card")
  let idLast4 = sameType ? profile.idLast4 || null : null
  let idFirst3 = sameType ? profile.idFirst3 || null : null
  let idHash = sameType ? profile.idHash || null : null
  let idImageData = sameType ? profile.idImageData || null : null
  let identityChanged = !sameType || idName !== (profile.idName || '')

  if (idNumber) {
    if (idType === 'NIN' && idNumber.length !== 11)
      return NextResponse.json({ error: 'NIN must be exactly 11 digits.' }, { status: 400 })
    if (idType !== 'NIN' && idNumber.length < 6)
      return NextResponse.json({ error: 'Enter the full number on your ' + idType.toLowerCase() + '.' }, { status: 400 })
    idHash = crypto.createHmac('sha256', process.env.AUTH_SECRET || 'dev').update(idType + ':' + idNumber).digest('hex')
    idLast4 = idNumber.slice(-4)
    idFirst3 = idNumber.slice(0, 3)
    identityChanged = true
    const dup = await db.profile.findFirst({ where: { idHash, NOT: { userId: user.id } } })
    if (dup) return NextResponse.json({ error: 'This ID number is already registered to another account.' }, { status: 409 })
  }
  if (idImage) {
    const m = idImage.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/)
    if (!m) return NextResponse.json({ error: 'ID photo must be a JPG, PNG or WebP image.' }, { status: 400 })
    const bytes = Math.floor((m[2].length * 3) / 4)
    if (bytes > 100 * 1024)
      return NextResponse.json({ error: 'ID photo is too large. Maximum size is 100KB after compression.' }, { status: 400 })
    idImageData = idImage
    identityChanged = true
  }
  const wantsIdentity = !!(idNumber || idImage || idName || profile.idLast4)
  if (wantsIdentity && idName.length < 3)
    return NextResponse.json({ error: 'Enter the name exactly as written on your ID.' }, { status: 400 })
  if (wantsIdentity && !idImageData)
    return NextResponse.json({ error: 'Upload a photo of your ' + idType.toLowerCase() + '. It will be compressed to a maximum of 100KB.' }, { status: 400 })

  const data: any = {
    displayName, phone,
    city: String(b.city || '').trim() || null,
    bio: String(b.bio || '').trim() || null,
    channels, idType, idName: idName || null, idFirst3, idLast4, idHash, idImageData,
  }
  await db.profile.update({ where: { userId: user.id }, data })
  // Changing identity details sends identity verification back for review.
  if (identityChanged && idLast4) {
    const vData: any = { step: 'IDENTITY', status: 'PENDING' }
    vData['userId'] = user.id
    await db.memberVerification.upsert({
      where: { userId_step: { userId: user.id, step: 'IDENTITY' } },
      update: { status: 'PENDING', reviewerNote: null, reviewedById: null, reviewedAt: null } as any,
      create: vData,
    }).catch(() => null)
  }
  return NextResponse.json({ ok: true })
}
