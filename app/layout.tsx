export const metadata={title:'ReachEarn',description:'Digital campaign distribution, promotion and rewards.'}
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en"><body style={{margin:0,fontFamily:'system-ui,sans-serif'}}>
  <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'14px 24px',borderBottom:'1px solid #e5e5e5'}}>
   <a href="/" style={{fontWeight:800,fontSize:20,color:'#0a7a42',textDecoration:'none'}}>ReachEarn</a>
   <nav style={{display:'flex',gap:16}}>
    <a href="/dashboard">Dashboard</a><a href="/login">Log in</a><a href="/register">Register</a>
   </nav>
  </header>
  {children}
 </body></html>
}
