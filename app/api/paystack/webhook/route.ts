import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { settleActivationPayment } from '@/lib/paystack'
export async function POST(req: Request) {
  const raw = await req.text()
  const signature = req.headers.get('x-paystack-signature') || ''
  const hash = crypto.createHmac('sha512', process.env.PAYSTACK_SECRET_KEY || '').update(raw).digest('hex')
  if (hash !== signature) return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 })
  const event = JSON.parse(raw)
  if (event.event === 'charge.success' && event.data && event.data.reference) {
    await settleActivationPayment(String(event.data.reference)).catch(() => null)
  }
  return NextResponse.json({ received: true })
}
