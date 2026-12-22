import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyPassword,setSession } from '@/lib/auth'
export async function POST(req:Request){
 const b=await req.json().catch(()=>({}))
 const email=String(b.email||'').trim().toLowerCase(), password=String(b.password||'')
 const user=await db.user.findUnique({where:{email}})
 if(!user||!verifyPassword(password,user.passwordHash)) return NextResponse.json({error:'Invalid email or password.'},{status:401})
 if(user.suspended) return NextResponse.json({error:'This account is suspended.'},{status:403})
 await setSession(user.id)
 return NextResponse.json({ok:true,role:user.role})
}
