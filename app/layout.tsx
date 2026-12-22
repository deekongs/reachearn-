import './globals.css'
import { currentUser } from '@/lib/auth'
import LogoutButton from '@/components/LogoutButton'
export const metadata={title:'ReachEarn',description:'Digital campaign distribution, promotion and rewards.'}
export const dynamic='force-dynamic'
export default async function RootLayout({children}:{children:React.ReactNode}){
 const user=await currentUser().catch(()=>null)
 return <html lang="en"><body>
  <header className="header"><a className="logo" href="/">ReachEarn</a>
   <nav className="nav">
    {user?<><a href="/dashboard">Dashboard</a><LogoutButton/></>
     :<><a href="/advertiser/apply">Advertise</a><a href="/login">Log in</a><a className="btn" href="/register">Register</a></>}
   </nav>
  </header>{children}
 </body></html>
}
