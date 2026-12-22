
import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import ProfileForm from '@/components/ProfileForm'
export const dynamic='force-dynamic'
export default async function Page(){
 const user=await currentUser();if(!user)redirect('/login')
 const name=user.profile?.displayName||user.email
 const initials=name.split(' ').map((w:string)=>w[0]).slice(0,2).join('').toUpperCase()
 const joined=await (db as any).participation.count({where:{userId:user.id}}).catch(()=>0)
 const created=await (db as any).campaign.count({where:{ownerId:user.id}}).catch(()=>0)
 const fields=[user.profile?.displayName,user.profile?.phone,user.profile?.city,user.profile?.bio,user.profile?.idLast4,(user.profile?.channels||[]).length>0?'y':null]
 const complete=Math.round(fields.filter(Boolean).length/fields.length*100)
 return <main className="wrap">
  <section className="profile-hero">
   <div className="avatar big">{initials}</div>
   <div style={{flex:1,minWidth:220}}>
    <h1>{name}</h1>
    <p>{user.email}</p>
    <div className="hero-tags"><span>{user.role}</span><span>{user.emailVerifiedAt?'✓ Email verified':'Email not verified'}</span>
    {user.profile?.city&&<span>📍 {user.profile.city}</span>}</div>
   </div>
   <div className="profile-stats">
    <div><b>{joined}</b><span>Joined</span></div>
    <div><b>{created}</b><span>Created</span></div>
    <div><b>{complete}%</b><span>Profile</span></div>
   </div>
  </section>
  <div className="progress"><div style={{width:complete+'%'}}/></div>
  <p className="muted" style={{marginTop:8}}>{complete<100?'Complete your profile to unlock higher-value campaigns.':'Your profile is complete. 🎉'}
  {user.profile?.inviteCode&&<> Invite code: <b>{user.profile.inviteCode}</b></>}</p>
  <ProfileForm p={{...user.profile,email:user.email}}/>
 </main>
}
