import { NextResponse } from 'next/server'
import { currentUser, newId } from '@/lib/auth'
import { db } from '@/lib/db'
import { paystackEnabled, paystackInitialize } from '@/lib/paystack'
import { ACTIVATION_FEE_NGN } from '@/lib/wallet'
export async function POST() {
  const user: any = await currentUser()
  if (!user) return NextResponse.json({ error: 'Log in first.' }, { status: 401 })
  if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN')
    return NextResponse.json({ error: 'Admin accounts are exempt from the activation fee.' }, { status: 400 })
  if (user.role !== 'ADVERTISER')
    return NextResponse.json({ error: 'Only approved advertisers pay the activation fee.' }, { status: 403 })
  if (user.activationPaidAt) return NextResponse.json({ error: 'Activation fee already paid.' }, { status: 409 })
  if (!paystackEnabled())
    return NextResponse.json({ error: 'Online payment is not switched on yet. Please contact admin.' }, { status: 503 })
  const reference = 'RE-ACT-' + newId()
  const data: any = { id: newId(), purpose: 'ACTIVATION', amountNgn: ACTIVATION_FEE_NGN, reference, status: 'PENDING', provider: 'paystack' }
  data['userId'] = user.id
  await (db as any).payment.create({ data })
  const res = await paystackInitialize(user.email, ACTIVATION_FEE_NGN * 100, reference, { purpose: 'ACTIVATION' })
  if (!res.status) return NextResponse.json({ error: res.message || 'Could not start payment.' }, { status: 502 })
  return NextResponse.json({ accessCode: res.data.access_code, reference })
}
