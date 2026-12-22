
'use client'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
export default function MobileDrawer({role}:{role:string}){
 const [open,setOpen]=useState(false)
 const pathname=usePathname()
 if(pathname.startsWith('/dashboard'))return null
 const isAdmin=role==='ADMIN'||role==='SUPER_ADMIN'
 const links:[string,string][]=[
  ['/dashboard','🏠 Overview'],['/dashboard?section=notifications','🔔 Notifications'],
  ['/marketplace','🛍️ Marketplace'],['/dashboard?section=joined','🎯 My campaigns'],
  ['/profile','👤 Profile'],['/verification','🪪 Verification']]
 if(isAdmin)links.push(['/dashboard?section=all-campaigns','📋 Campaigns'],['/dashboard?section=campaign-review','✅ Campaign review'],['/dashboard?section=reports','🚩 Reports'],['/campaigns/new','➕ Create campaign'])
 else links.push(['/advertiser/apply','📣 Advertiser application'])
 return <>
  <button className="btn secondary drawer-btn" onClick={()=>setOpen(true)}>☰ Menu</button>
  {open&&<div className="side-backdrop show" onClick={()=>setOpen(false)}/>}
  <aside className={'sidebar drawer'+(open?' open':'')}>
   <button className="drawer-close" onClick={()=>setOpen(false)}>✕</button>
   <div className="drawer-head"><div className="logo">Reach<span>Earn</span></div><span className="badge">{role}</span></div>
   {links.map(([href,label])=><a key={href+label} className="side-link" href={href} onClick={()=>setOpen(false)}>{label}</a>)}
  </aside>
 </>
}
