import './globals.css'
export const metadata={title:'ReachEarn',description:'Digital campaign distribution, promotion and rewards.'}
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en"><body>
  <header className="header"><a className="logo" href="/">ReachEarn</a>
   <nav className="nav"><a href="/dashboard">Dashboard</a><a href="/advertiser/apply">Advertise</a><a href="/login">Log in</a><a className="btn" href="/register">Register</a></nav>
  </header>{children}
 </body></html>
}
