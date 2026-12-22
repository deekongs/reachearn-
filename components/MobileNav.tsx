
'use client'
import { useState } from 'react'
export default function MobileNav({children}:{children:React.ReactNode}){
 const [open,setOpen]=useState(false)
 return <><button className="burger" onClick={()=>setOpen(!open)} aria-label="Menu">{open?'✕':'☰'}</button>
 <nav className={'nav'+(open?' open':'')} onClick={()=>setOpen(false)}>{children}</nav></>
}
