import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(req: Request) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'Log in first.' }, { status: 401 })
  const b = await req.json().catch(() => ({}))
  const displayName = String(b.displayName || '').trim()
  const phone = String(b.phone || '').trim()
  if (displayName.length < 2 || phone.length < 7)
    return NextResponse.json({ error: 'Enter your name and phone.' }, { status: 400 })
  const channels = Array.isArray(b.channels) ? b.channels.map(String).slice(0, 8) : []
  const idType = String(b.idType || '').trim() || null
  const idNumber = String(b.idNumber || '').replace(/\D/g, '')
  let idLast4: string | null = user.profile?.idLast4 || null
  let idHash: string | null = (user.profile as any)?.idHash || null
  if (idNumber) {
    if (idType === 'NIN' && idNumber.length !== 11)
      return NextResponse.json({ error: 'NIN must be exactly 11 digits.' }, { status: 400 })
    if (idNumber.length < 6)
      return NextResponse.json({ error: 'Enter the full ID number.' }, { status: 400 })
    idHash = crypto.createHmac('sha256', process.env.AUTH_SECRET || 'dev').update(idType + ':' + idNumber).digest('hex')
    idLast4 = idNumber.slice(-4)
    const dup = await db.profile.findFirst({ where: { idHash, NOT: { userId: user.id } } })
    if (dup)
      return NextResponse.json({ error: 'This ID number is already registered to another account.' }, { status: 409 })
  }
  const data: any = {
    displayName,
    phone,
    city: String(b.city || '').trim() || null,
    bio: String(b.bio || '').trim() || null,
    channels,
    idType,
    idLast4,
    idHash,
  }
  await db.profile.update({ where: { userId: user.id }, data })
  return NextResponse.json({ ok: true })
}
