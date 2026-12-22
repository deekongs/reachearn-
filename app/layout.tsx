import './globals.css'
import { currentUser } from '@/lib/auth'
export const metadata={title:'ReachEarn',description:'Digital campaign distribution, promotion and rewards.'}
export const dynamic='force-dynamic'
export default async function RootLayout({children}:{children:React.ReactNode}){
 const user=await currentUser().catch(()=>null)
 return <html lang="en"><body>
  <header className="header"><a className="logo" href="/">ReachEarn</a>
   <nav className="nav">
    {user?<>
     <a href="/dashboard">Dashboard</a><a href="/profile">Profile</a><a href="/verification">Verification</a>
     {(user.role==='ADMIN'||user.role==='SUPER_ADMIN')&&<a href="/admin">Admin</a>}
     <form action="/api/auth/logout" method="post" style={{margin:0}}><button className="btn secondary">Log out</button></form>
    </>:<>
     <a href="/advertiser/apply">Advertise</a><a href="/login">Log in</a><a className="btn" href="/register">Register</a>
    </>}
   </nav>
  </header>{children}
 </body></html>
}
