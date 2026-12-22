import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword,setSession,inviteCode,newId } from '@/lib/auth'
export async function POST(req:Request){
 const b=await req.json().catch(()=>({}))
 const email=String(b.email||'').trim().toLowerCase(), password=String(b.password||''), displayName=String(b.displayName||'').trim(), phone=String(b.phone||'').trim()
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({error:'Enter a valid email.'},{status:400})
 if(password.length<8) return NextResponse.json({error:'Password must be at least 8 characters.'},{status:400})
 if(displayName.length<2||phone.length<7) return NextResponse.json({error:'Enter your name and phone number.'},{status:400})
 if(await db.user.findUnique({where:{email}})) return NextResponse.json({error:'An account with this email already exists.'},{status:409})
 const count=await db.user.count()
 const user=await db.user.create({data:{id:newId(),email,passwordHash:hashPassword(password),role:count===0?'SUPER_ADMIN':'MEMBER',updatedAt:new Date(),profile:{create:{id:newId(),displayName,phone,inviteCode:inviteCode()}}}})
 await setSession(user.id)
 return NextResponse.json({ok:true,role:user.role})
}
