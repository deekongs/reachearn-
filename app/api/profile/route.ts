import { NextResponse } from 'next/server'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
export async function POST(req:Request){
 const user=await currentUser(); if(!user) return NextResponse.json({error:'Log in first.'},{status:401})
 const b=await req.json().catch(()=>({}))
 const displayName=String(b.displayName||'').trim(), phone=String(b.phone||'').trim()
 if(displayName.length<2||phone.length<7) return NextResponse.json({error:'Enter your name and phone.'},{status:400})
 const channels=Array.isArray(b.channels)?b.channels.map(String).slice(0,8):[]
 await db.profile.update({where:{userId:user.id},data:{displayName,phone,city:String(b.city||'').trim()||null,bio:String(b.bio||'').trim()||null,channels,idType:String(b.idType||'').trim()||null,idLast4:String(b.idLast4||'').trim().slice(-4)||null}})
 return NextResponse.json({ok:true})
}
