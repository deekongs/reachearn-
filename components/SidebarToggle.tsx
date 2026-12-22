
'use client'
import { useEffect,useState } from 'react'
export default function SidebarToggle(){
 const [open,setOpen]=useState(false)
 function set(next:boolean){setOpen(next);document.body.classList.toggle('side-open',next)}
 useEffect(()=>{
  document.body.classList.remove('side-open')
  const close=()=>set(false)
  document.querySelectorAll('.sidebar a').forEach(a=>a.addEventListener('click',close))
  return ()=>{document.body.classList.remove('side-open')}
 },[])
 return <>
  <button className="btn secondary side-toggle" onClick={()=>set(!open)}>{open?'✕ Close menu':'☰ Menu'}</button>
  <div className="side-backdrop" onClick={()=>set(false)}/>
 </>
}
