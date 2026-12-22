import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
export const dynamic='force-dynamic'
export default async function Page(){
 const user=await currentUser(); if(!user) redirect('/login')
 return <main style={{maxWidth:800,margin:'40px auto',padding:24,fontFamily:'system-ui'}}>
  <h1>Hello, {user.profile?.displayName||user.email}</h1>
  <p>Role: <b>{user.role}</b></p>
  <p>Invite code: <b>{user.profile?.inviteCode}</b></p>
  {(user.role==='ADMIN'||user.role==='SUPER_ADMIN')&&<p><a href="/admin">Open admin</a></p>}
  <form action="/api/auth/logout" method="post"><button>Log out</button></form>
 </main>
}
