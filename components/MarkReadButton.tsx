'use client'
import { useState } from 'react'
import Loader from './Loader'
export default function MarkReadButton(){const [busy,setBusy]=useState(false);async function mark(){if(busy)return;setBusy(true);await fetch('/api/notifications/read',{method:'POST'}).catch(()=>{});window.location.reload()}return <button className="btn secondary" disabled={busy} onClick={mark}>{busy?<><Loader/> Marking...</>:'Mark all as read'}</button>}
