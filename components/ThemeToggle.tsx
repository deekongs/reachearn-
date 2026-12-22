
'use client'
import { useEffect,useState } from 'react'
export default function ThemeToggle(){
 const [dark,setDark]=useState(false)
 useEffect(()=>{setDark(document.documentElement.dataset.theme==='dark')},[])
 function toggle(){const next=dark?'light':'dark';document.documentElement.dataset.theme=next;localStorage.setItem('re-theme',next);setDark(!dark)}
 return <button className="theme-btn" onClick={toggle} aria-label="Toggle theme">{dark?'☀️ Light':'🌙 Dark'}</button>
}
