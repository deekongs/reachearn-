'use client'
import { useState } from 'react'
import Loader from './Loader'
export default function LogoutButton(){
 const [busy,setBusy]=useState(false)
 async function out(){if(busy)return;setBusy(true)
  await fetch('/api/auth/logout',{method:'POST'}).catch(()=>{})
  window.location.href='/'}
 return <button className="btn secondary" disabled={busy} onClick={out}>{busy?<><Loader/> Logging out...</>:'Log out'}</button>
}
