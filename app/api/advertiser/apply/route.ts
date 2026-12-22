import { NextResponse } from 'next/server'
import { currentUser,newId } from '@/lib/auth'
import { db } from '@/lib/db'
export async function POST(req:Request){
 const user=await currentUser(); if(!user) return NextResponse.json({error:'Log in first.'},{status:401})
 const b=await req.json().catch(()=>({}))
 const g=(k:string)=>String(b[k]||'').trim()
 if(g('businessName').length<2||g('category').length<2||g('contactName').length<2||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(g('email'))||g('phone').length<7||g('description').length<10)
  return NextResponse.json({error:'Complete business name, category, contact, valid email, phone and a short description.'},{status:400})
 const app=await db.advertiserApplication.create({data:{id:newId(),applicantId:user.id,businessName:g('businessName'),category:g('category'),contactName:g('contactName'),email:g('email').toLowerCase(),phone:g('phone'),website:g('website')||null,address:g('address')||null,registrationDetails:g('registrationDetails')||null,description:g('description'),intendedCategories:g('intendedCategories')||null,status:'SUBMITTED',updatedAt:new Date()}})
 await db.notification.create({data:{id:newId(),userId:user.id,title:'Application submitted',body:'Your advertiser application for '+app.businessName+' is under review.'}})
 return NextResponse.json({ok:true})
}
