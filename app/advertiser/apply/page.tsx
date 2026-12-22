
import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import AdvertiserForm from '@/components/AdvertiserForm'
export const dynamic='force-dynamic'
export default async function Page(){
 const user=await currentUser(); if(!user) redirect('/login')
 if(user.role==='ADMIN'||user.role==='SUPER_ADMIN') redirect('/campaigns/new')
 const app=await db.advertiserApplication.findFirst({where:{applicantId:user.id},orderBy:{createdAt:'desc'}})
 if(app&&app.status!=='REJECTED'){
  const messages:any={SUBMITTED:'Your application has been received and is waiting for review.',UNDER_REVIEW:'Your application is currently being reviewed.',INFO_REQUESTED:'We need more information before approval.',APPROVED:'You are an approved advertiser.',SUSPENDED:'Your advertiser account is suspended.'}
  return <main className="wrap"><div className="card" style={{maxWidth:640,margin:'30px auto'}}>
   <h1>{app.businessName}</h1><p><span className="badge">{app.status}</span></p>
   <p className="muted">{messages[app.status]||''}</p>
   {app.reviewerNote&&<div className="card" style={{background:'#fff8e6'}}><b>Message from admin</b><p>{app.reviewerNote}</p></div>}
   {app.status==='APPROVED'&&<p style={{marginTop:16}}><a className="btn" href="/campaigns/new">Create campaign</a></p>}
   <p className="muted">Submitted {app.createdAt.toLocaleDateString()}. You cannot submit another while this is active.</p>
  </div></main>}
 return <>{app?.status==='REJECTED'&&<main className="wrap" style={{paddingBottom:0}}><div className="card" style={{maxWidth:640,margin:'20px auto 0'}}><b>Your previous application was rejected.</b>{app.reviewerNote&&<p className="muted">{app.reviewerNote}</p>}<p className="muted">You may apply again below.</p></div></main>}<AdvertiserForm/></>
}
