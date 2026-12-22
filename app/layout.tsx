
import './globals.css'
import { currentUser } from '@/lib/auth'
import ThemeToggle from '@/components/ThemeToggle'
import MobileNav from '@/components/MobileNav'
import GlobalLoader from '@/components/GlobalLoader'
import MobileDrawer from '@/components/MobileDrawer'
export const metadata={title:'ReachEarn',description:'Digital campaign distribution, promotion and rewards.'}
export const dynamic='force-dynamic'
export default async function RootLayout({children}:{children:React.ReactNode}){
 const user=await currentUser().catch(()=>null)
 return <html lang="en" suppressHydrationWarning><head>
  <script dangerouslySetInnerHTML={{__html:"try{document.documentElement.dataset.theme=localStorage.getItem('re-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){}"}}/>
 </head><body>
  <header className="header"><a className="logo" href="/">Reach<span>Earn</span></a>
   <MobileNav>
    <a href="/marketplace">Marketplace</a>
    {user?<>
     <a href="/dashboard">Dashboard</a><a href="/profile">Profile</a><a href="/verification">Verification</a>
     {(user.role==='ADMIN'||user.role==='SUPER_ADMIN')&&<a href="/dashboard?section=all-campaigns">Admin</a>}
     <ThemeToggle/>
     <form action="/api/auth/logout" method="post" style={{margin:0}}><button className="btn secondary">Log out</button></form>
    </>:<>
     <a href="/advertiser/apply">Advertise</a><a href="/login">Log in</a><ThemeToggle/><a className="btn" href="/register">Register</a>
    </>}
   </MobileNav>
  </header><GlobalLoader/>{user&&<MobileDrawer role={user.role} name={user.profile?.displayName||user.email}/>}{children}
  <footer className="footer">ReachEarn · Promote campaigns. Reach people. Earn rewards.</footer>
 </body></html>
}
