import { NextResponse } from 'next/server'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { makeToken,hashToken,sendVerificationEmail } from '@/lib/email'
export async function POST(){
 const user:any=await currentUser()
 if(!user) return NextResponse.json({error:'Log in first.'},{status:401})
 if(user.emailVerifiedAt) return NextResponse.json({error:'Email already verified.'},{status:409})
 const token=makeToken()
 await db.user.update({where:{id:user.id},data:{emailVerifyTokenHash:hashToken(token),emailVerifyExpiresAt:new Date(Date.now()+1000*60*60*24),updatedAt:new Date()} as any})
 const sent=await sendVerificationEmail(user.email,token)
 return NextResponse.json({ok:true,sent})
}
