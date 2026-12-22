
'use client'
import { useState } from 'react'
export default function SidebarToggle(){
 const [open,setOpen]=useState(false)
 function toggle(){const next=!open;setOpen(next);document.body.classList.toggle('side-open',next)}
 return <button className="btn secondary side-toggle" onClick={toggle}>{open?'✕ Close menu':'☰ Menu'}</button>
}
