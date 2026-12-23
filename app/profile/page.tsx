
import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import ProfileForm from '@/components/ProfileForm'
export const dynamic='force-dynamic'
export default async function Page(){
 const user=await currentUser();if(!user)redirect('/login')
 const name=user.profile?.displayName||user.email
 const initials=name.split(' ').map((w:string)=>w[0]).slice(0,2).join('').toUpperCase()
 return <main className="wrap">
  <section className="profile-head">
   <div className="avatar">{initials}</div>
   <div><h1 style={{margin:'0 0 4px'}}>{name}</h1>
   <p className="muted" style={{margin:0}}>{user.email} · <span className="badge">{user.role}</span> <span className="badge">{user.emailVerifiedAt?'Email verified':'Email not verified'}</span></p>
   {user.profile?.inviteCode&&<p className="muted">Invite code: <b>{user.profile.inviteCode}</b></p>}</div>
  </section>
  {(()=>{const {idImageData,idHash,...safeProfile}:any=user.profile||{};return <ProfileForm p={{...safeProfile,hasIdImage:!!idImageData,email:user.email}}/>})()}
 </main>
}
