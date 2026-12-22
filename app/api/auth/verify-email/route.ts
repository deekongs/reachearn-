import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashToken } from '@/lib/email'
export async function POST(req:Request){
 const b=await req.json().catch(()=>({}))
 const token=String(b.token||'')
 if(!token) return NextResponse.json({error:'Missing token.'},{status:400})
 const user:any=await db.user.findFirst({where:{emailVerifyTokenHash:hashToken(token)} as any})
 if(!user) return NextResponse.json({error:'This verification link is invalid or already used.'},{status:400})
 if(user.emailVerifyExpiresAt&&new Date(user.emailVerifyExpiresAt)<new Date())
  return NextResponse.json({error:'This link has expired. Log in and request a new one.'},{status:400})
 await db.user.update({where:{id:user.id},data:{emailVerifiedAt:new Date(),emailVerifyTokenHash:null,emailVerifyExpiresAt:null,updatedAt:new Date()} as any})
 return NextResponse.json({ok:true})
}
