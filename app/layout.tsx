
import './globals.css'
import { currentUser } from '@/lib/auth'
import ThemeToggle from '@/components/ThemeToggle'
import MobileNav from '@/components/MobileNav'
import GlobalLoader from '@/components/GlobalLoader'
import AppSidebar from '@/components/AppSidebar'
import { db } from '@/lib/db'
export const metadata={title:'ReachEarn',description:'Digital campaign distribution, promotion and rewards.'}
export const dynamic='force-dynamic'
export default async function RootLayout({children}:{children:React.ReactNode}){
 const user=await currentUser().catch(()=>null)
 let badges:any={}
 if(user){try{
  badges.notifications=await db.notification.count({where:{userId:user.id,read:false}})
  if(user.role==='ADMIN'||user.role==='SUPER_ADMIN'){
   badges.reports=await (db as any).campaignReport.count({where:{status:'PENDING'}}).catch(()=>0)
   badges['campaign-review']=await (db as any).campaign.count({where:{status:'SUBMITTED'}}).catch(()=>0)
   badges.applications=await db.advertiserApplication.count({where:{status:'SUBMITTED'}})
   badges.verifications=await db.memberVerification.count({where:{status:'PENDING'}})
  }
  badges.submissions=await (db as any).submission.count({where:{status:'PENDING',OR:[{userId:user.id},{campaign:{ownerId:user.id}}]}}).catch(()=>0)
 }catch(e){}}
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
  </header><GlobalLoader/>
  {user?<div className="shell"><AppSidebar role={user.role} name={user.profile?.displayName||user.email} badges={badges}/>
   <div className="shell-content">{children}</div></div>:children}
  <footer className="footer">ReachEarn · Promote campaigns. Reach people. Earn rewards.</footer>
 </body></html>
}
