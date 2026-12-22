
'use client'
import { useEffect,useState } from 'react'
import { usePathname } from 'next/navigation'
import Loader from './Loader'
export default function GlobalLoader(){
 const [busy,setBusy]=useState(false)
 const pathname=usePathname()
 useEffect(()=>{setBusy(false)},[pathname])
 useEffect(()=>{
  let timer:any
  function start(){clearTimeout(timer);timer=setTimeout(()=>setBusy(true),120)}
  function onClick(e:MouseEvent){
   const a=(e.target as HTMLElement).closest('a') as HTMLAnchorElement|null
   if(a&&a.href&&a.origin===window.location.origin&&!a.href.includes('#')){
    if(a.pathname===window.location.pathname&&a.search===window.location.search)return
    start();return
   }
   const btn=(e.target as HTMLElement).closest('button') as HTMLButtonElement|null
   if(btn&&btn.type==='submit'&&btn.form)start()
  }
  function onSubmit(){start()}
  document.addEventListener('click',onClick)
  document.addEventListener('submit',onSubmit)
  const stop=()=>{clearTimeout(timer);setBusy(false)}
  window.addEventListener('pageshow',stop)
  return ()=>{document.removeEventListener('click',onClick);document.removeEventListener('submit',onSubmit);window.removeEventListener('pageshow',stop)}
 },[])
 if(!busy)return null
 return <><div className="load-bar"/><div className="load-pill"><Loader/> Loading...</div></>
}
