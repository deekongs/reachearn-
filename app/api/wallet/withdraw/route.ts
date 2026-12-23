import { NextResponse } from 'next/server'
import { currentUser, newId } from '@/lib/auth'
import { db } from '@/lib/db'
import { walletBalance, addLedger, MIN_WITHDRAWAL_NGN, WITHDRAWAL_FEE_NGN } from '@/lib/wallet'
export async function POST(req: Request) {
  const user: any = await currentUser()
  if (!user) return NextResponse.json({ error: 'Log in first.' }, { status: 401 })
  const b = await req.json().catch(() => ({}))
  const amount = Math.floor(Number(b.amountNgn) || 0)
  const bankName = String(b.bankName || '').trim()
  const accountNumber = String(b.accountNumber || '').trim()
  const accountName = String(b.accountName || '').trim()
  if (amount < MIN_WITHDRAWAL_NGN)
    return NextResponse.json({ error: 'Minimum withdrawal is ₦' + MIN_WITHDRAWAL_NGN.toLocaleString() + '.' }, { status: 400 })
  if (!bankName || !/^\d{10}$/.test(accountNumber) || accountName.length < 3)
    return NextResponse.json({ error: 'Enter your bank, a valid 10-digit account number and the account name.' }, { status: 400 })
  const identity = await db.memberVerification.findFirst({ where: { userId: user.id, step: 'IDENTITY' } }).catch(() => null)
  const isAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'
  if (!isAdmin && (!identity || !['APPROVED', 'WAIVED'].includes(identity.status)))
    return NextResponse.json({ error: 'Government ID verification is required before withdrawing. Complete it on the verification page.' }, { status: 403 })
  const pending = await (db as any).withdrawal.findFirst({ where: { userId: user.id, status: 'PENDING' } }).catch(() => null)
  if (pending) return NextResponse.json({ error: 'You already have a pending withdrawal. Wait for it to be processed first.' }, { status: 409 })
  const balance = await walletBalance(user.id)
  if (amount > balance)
    return NextResponse.json({ error: 'Amount is above your available balance of ₦' + balance.toLocaleString() + '.' }, { status: 400 })
  const bankData: any = { bankName, accountNumber, accountName }
  const existingBank = await (db as any).bankAccount.findUnique({ where: { userId: user.id } }).catch(() => null)
  if (existingBank) await (db as any).bankAccount.update({ where: { id: existingBank.id }, data: bankData })
  else { bankData.id = newId(); bankData['userId'] = user.id; await (db as any).bankAccount.create({ data: bankData }) }
  const w: any = { id: newId(), amountNgn: amount, feeNgn: WITHDRAWAL_FEE_NGN, netNgn: amount - WITHDRAWAL_FEE_NGN, status: 'PENDING', bankName, accountNumber, accountName }
  w['userId'] = user.id
  const withdrawal = await (db as any).withdrawal.create({ data: w })
  await addLedger(user.id, 'WITHDRAWAL_HOLD', -amount, 'wd-hold-' + withdrawal.id,
    'Withdrawal requested: ₦' + amount.toLocaleString() + ' (fee ₦' + WITHDRAWAL_FEE_NGN + ', you receive ₦' + (amount - WITHDRAWAL_FEE_NGN).toLocaleString() + ')', withdrawal.id)
  return NextResponse.json({ ok: true })
}
