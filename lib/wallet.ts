import { db } from '@/lib/db'
export const MIN_WITHDRAWAL_NGN = 2100
export const WITHDRAWAL_FEE_NGN = 100
export const ACTIVATION_FEE_NGN = 1000
export async function walletBalance(userId: string): Promise<number> {
  const rows = await (db as any).ledgerEntry.findMany({ where: { userId }, select: { amountNgn: true } }).catch(() => [])
  return rows.reduce((s: number, r: any) => s + r.amountNgn, 0)
}
export async function addLedger(userId: string, type: string, amountNgn: number, reference: string, description: string, relatedId?: string) {
  const existing = await (db as any).ledgerEntry.findUnique({ where: { reference } }).catch(() => null)
  if (existing) return existing
  const data: any = { id: reference, type, amountNgn, reference, description, relatedId: relatedId || null }
  data['userId'] = userId
  return (db as any).ledgerEntry.create({ data })
}
