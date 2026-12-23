import { NextResponse } from 'next/server'
import { currentUser } from '@/lib/auth'
import { settleActivationPayment } from '@/lib/paystack'
export async function POST(req: Request) {
  const user: any = await currentUser()
  if (!user) return NextResponse.json({ error: 'Log in first.' }, { status: 401 })
  const b = await req.json().catch(() => ({}))
  const result = await settleActivationPayment(String(b.reference || ''))
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 })
  return NextResponse.json({ ok: true })
}
