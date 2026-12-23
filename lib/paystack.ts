import { db } from '@/lib/db'
const clean = (v?: string) => (v || '').trim().replace(/^["']|["']$/g, '')
const SECRET = () => clean(process.env.PAYSTACK_SECRET_KEY)
export function paystackEnabled() {
  return ['true', '1', 'yes'].includes(clean(process.env.PAYMENTS_ENABLED).toLowerCase()) && !!SECRET()
}
export function paystackConfigError(): string | null {
  if (!['true', '1', 'yes'].includes(clean(process.env.PAYMENTS_ENABLED).toLowerCase()))
    return 'Payments are switched off (PAYMENTS_ENABLED is not true in this deployment).'
  if (!SECRET())
    return 'Paystack secret key is missing in this deployment (PAYSTACK_SECRET_KEY). Add it in Vercel for Production, then redeploy.'
  return null
}
export async function paystackInitialize(email: string, amountKobo: number, reference: string, metadata: any) {
  const r = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + SECRET(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, amount: amountKobo, reference, currency: 'NGN', metadata }),
  })
  return r.json()
}
export async function paystackVerify(reference: string) {
  const r = await fetch('https://api.paystack.co/transaction/verify/' + encodeURIComponent(reference), {
    headers: { Authorization: 'Bearer ' + SECRET() },
  })
  return r.json()
}
// Idempotent: safe to call from both the verify endpoint and the webhook.
export async function settleActivationPayment(reference: string) {
  const payment = await (db as any).payment.findUnique({ where: { reference } }).catch(() => null)
  if (!payment) return { ok: false, error: 'Payment not found.' }
  if (payment.status === 'SUCCESS') return { ok: true, already: true }
  const res = await paystackVerify(reference)
  const d = res && res.data
  if (!res.status || !d || d.status !== 'success')
    return { ok: false, error: 'Payment not confirmed by Paystack yet.' }
  if (d.amount !== payment.amountNgn * 100 || d.currency !== 'NGN')
    return { ok: false, error: 'Payment amount does not match.' }
  await (db as any).payment.update({ where: { id: payment.id }, data: { status: 'SUCCESS', providerRef: String(d.id), paidAt: new Date() } })
  if (payment.purpose === 'ACTIVATION') {
    await (db as any).user.update({ where: { id: payment.userId }, data: { activationPaidAt: new Date() } })
    // Keep the legacy FEE verification record in sync so no screen shows it pending.
    const feeData: any = { step: 'FEE', status: 'APPROVED', feeAmountNgn: payment.amountNgn, reviewedAt: new Date() }
    feeData['userId'] = payment.userId
    await db.memberVerification.upsert({
      where: { userId_step: { userId: payment.userId, step: 'FEE' } },
      update: { status: 'APPROVED', feeAmountNgn: payment.amountNgn, reviewedAt: new Date() },
      create: feeData,
    }).catch(() => null)
    const n: any = { id: 'ntf-' + payment.id, title: 'Advertiser activated', body: 'Your one-time activation fee is confirmed. You can now submit campaigns for review.' }
    n['userId'] = payment.userId
    await db.notification.create({ data: n }).catch(() => null)
  }
  return { ok: true }
}
