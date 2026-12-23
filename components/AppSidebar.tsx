
'use client'
import { useEffect,useState } from 'react'
import { usePathname } from 'next/navigation'
const I:any={
 home:<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>,
 bell:<path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15zM10 21a2 2 0 0 0 4 0"/>,
 shop:<path d="M4 10l1.5-5h13L20 10a3.5 3.5 0 0 1-7 0 3.5 3.5 0 0 1-7 0 3.5 3.5 0 0 1-2 0zM5 13v7h14v-7M9.5 20v-5h5v5"/>,
 target:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></>,
 user:<><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-5.5 8-5.5s6.5 1.5 8 5.5"/></>,
 shield:<path d="M12 3l8 3v6c0 4.5-3.5 7.5-8 9-4.5-1.5-8-4.5-8-9V6zM9 12l2 2 4-4"/>,
 list:<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>,
 check:<><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5.5"/></>,
 flag:<path d="M5 21V4m0 1h12l-2.5 3.5L17 12H5"/>,
 plus:<><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></>,
 wallet:<><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16.5 15h.01"/></>,
 mega:<path d="M3 11v3l4 1 11 5V5L7 10H3zM7 15v4a2 2 0 0 0 4 0v-3"/>,
}
function Icon({name}:{name:string}){
 return <svg className="side-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{I[name]}</svg>
}
export default function AppSidebar({role,name,badges={}}:{role:string,name?:string,badges?:any}){
 const [open,setOpen]=useState(false)
 const [section,setSection]=useState('')
 useEffect(()=>{setSection(new URLSearchParams(window.location.search).get('section')||'')},[pathname])
 const pathname=usePathname()
 const isAdmin=role==='ADMIN'||role==='SUPER_ADMIN'
 const menu:[string,string,string][]=[
  ['/dashboard','home','Overview'],['/dashboard?section=notifications','bell','Notifications'],
  ['/marketplace','shop','Marketplace'],['/dashboard?section=joined','target','My campaigns'],
  ['/dashboard?section=submissions','check','Submissions'],['/wallet','wallet','My wallet']]
 const account:[string,string,string][]=[['/profile','user','Profile'],['/verification','shield','Verification']]
 const admin:[string,string,string][]=[
  ['/dashboard?section=verifications','shield','Verification queue'],['/dashboard?section=applications','list','Applications'],
  ['/dashboard?section=members','user','Members'],['/dashboard?section=all-campaigns','list','Campaigns'],
  ['/dashboard?section=campaign-review','check','Campaign review'],['/dashboard?section=reports','flag','Reports'],
  ['/campaigns/new','plus','Create campaign']]
 const group=(title:string,links:[string,string,string][])=> <>
  <div className="side-head">{title}</div>
  {links.map(([href,icon,label])=>{const sec=href.includes('section=')?href.split('section=')[1]:'';const active=sec?section===sec:(pathname===href&&!section);const badge=badges[sec||label];return <a key={href+label} className={'side-link'+(active?' active':'')} href={href} onClick={()=>setOpen(false)}><Icon name={icon}/>{label}{badge?<span className="badge" style={{marginLeft:'auto'}}>{badge}</span>:null}</a>})}
 </>
 return <>
  <button className="btn secondary drawer-btn" onClick={()=>setOpen(true)}>☰ Menu</button>
  {open&&<div className="side-backdrop show" onClick={()=>setOpen(false)}/>}
  <aside className={'sidebar drawer'+(open?' open':'')}>
   <div className="drawer-top"><div className="logo-mark">R</div><div className="logo">Reach<span>Earn</span></div>
    <button className="drawer-close" onClick={()=>setOpen(false)}>✕</button></div>
   <form className="side-search" action="/marketplace"><input name="q" placeholder="Search campaigns..."/></form>
   {group('Menu',menu)}
   {isAdmin?group('Admin',admin):group('Advertise',[['/advertiser/apply','mega','Advertiser application'],['/dashboard?section=applications','list','My application status'],['/dashboard?section=campaigns','list','My created campaigns'],['/campaigns/new','plus','Create campaign'],['/advertiser/activate','wallet','Advertiser activation']])}
   {group('Account',account)}
   <div className="side-foot"><div className="side-avatar">{(name||role)[0].toUpperCase()}</div>
    <div><b>{name||'ReachEarn member'}</b><small>{role}</small></div></div>
  </aside>
 </>
}
