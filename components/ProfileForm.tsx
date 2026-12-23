
'use client'
import { useState } from 'react'
import Loader from './Loader'
const CHANNELS:[string,string][]=[['WhatsApp','💬'],['Facebook','👍'],['Instagram','📸'],['TikTok','🎵'],['X','𝕏'],['Telegram','✈️'],['YouTube','▶️'],['Offline','🤝']]
export default function ProfileForm({p}:{p:any}){
 const normalizeType=(t:string)=>t==='Voter card'?"Voter's card":['NIN',"Voter's card",'International passport'].includes(t)?t:'NIN'
 const [f,setF]=useState({displayName:p?.displayName||'',phone:p?.phone||'',city:p?.city||'',bio:p?.bio||'',idType:normalizeType(p?.idType||'NIN'),idNumber:'',idName:p?.idName||''})
 const [idImage,setIdImage]=useState('')
 const [imgInfo,setImgInfo]=useState('')
 const needsImage=true
 async function pickImage(file:File|undefined){
  if(!file)return
  if(!file.type.startsWith('image/')){setMsg('Please choose an image file (JPG or PNG).');return}
  setMsg('');setImgInfo('Compressing image...')
  try{
   const bmp=await createImageBitmap(file)
   let scale=Math.min(1,1200/Math.max(bmp.width,bmp.height))
   let dataUrl=''
   for(let attempt=0;attempt<8;attempt++){
    const canvas=document.createElement('canvas')
    canvas.width=Math.round(bmp.width*scale);canvas.height=Math.round(bmp.height*scale)
    const ctx=canvas.getContext('2d')!;ctx.drawImage(bmp,0,0,canvas.width,canvas.height)
    for(const q of [0.82,0.7,0.58,0.45,0.35]){
     dataUrl=canvas.toDataURL('image/jpeg',q)
     if(Math.round((dataUrl.length*3)/4)<=100*1024)break
    }
    if(Math.round((dataUrl.length*3)/4)<=100*1024)break
    scale*=0.75
   }
   const kb=Math.round((dataUrl.length*3)/4/1024)
   if(kb>100){setImgInfo('');setMsg('That image could not be compressed under 100KB. Please use a clearer, closer photo.');return}
   setIdImage(dataUrl);setImgInfo('Compressed to '+kb+'KB, ready to save.')
  }catch(e){setImgInfo('');setMsg('Could not read that image. Please use a JPG or PNG photo.')}
 }
 const [channels,setChannels]=useState<string[]>(p?.channels||[]);const [msg,setMsg]=useState('');const [busy,setBusy]=useState(false);const [ok,setOk]=useState(false)
 async function submit(e:React.FormEvent){e.preventDefault();if(busy)return;setBusy(true);setMsg('')
  const r=await fetch('/api/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...f,channels,idImage})})
  const d=await r.json().catch(()=>({}));setBusy(false);setOk(r.ok);setMsg(r.ok?'Profile saved successfully.':d.error||'Failed.')
  if(r.ok)setTimeout(()=>{window.location.href='/dashboard'},900)}
 const toggle=(c:string)=>setChannels(channels.includes(c)?channels.filter(x=>x!==c):[...channels,c])
 return <form className="pf" onSubmit={submit}>
  <section className="pf-card">
   <h2>👤 Personal details</h2><p className="muted">How advertisers and members see you on ReachEarn.</p>
   <div className="pf-grid">
    <label>Full name<input className="input" value={f.displayName} onChange={e=>setF({...f,displayName:e.target.value})}/></label>
    <label>Phone<input className="input" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})}/></label>
    <label>City<input className="input" placeholder="e.g. Lagos" value={f.city} onChange={e=>setF({...f,city:e.target.value})}/></label>
    <label>Email<input className="input" value={p?.email||''} disabled/></label>
   </div>
   <label>Bio<textarea className="input" rows={3} placeholder="Tell advertisers about your audience and reach..." value={f.bio} onChange={e=>setF({...f,bio:e.target.value})}/></label>
  </section>
  <section className="pf-card">
   <h2>📣 Promotion channels</h2><p className="muted">Tap every channel you can promote campaigns on. Advertisers filter by this.</p>
   <div className="chip-row">{CHANNELS.map(([c,icon])=>
    <button type="button" key={c} className={'chip'+(channels.includes(c)?' on':'')} onClick={()=>toggle(c)}>{icon} {c}{channels.includes(c)?' ✓':''}</button>)}</div>
  </section>
  <section className="pf-card">
   <h2>🪪 Identity</h2><p className="muted">Required for withdrawals and higher-value campaigns. We accept NIN, Voter's card and International passport only.</p>
   <p className="qualify">⚠️ <b>Important:</b> your ReachEarn account name, the name on your ID, and your bank account name must all tally (match) before you submit for verification. If they do not match, you will not be able to withdraw your earnings.</p>
   <div className="pf-grid">
    <label>Government ID type<select className="input" value={f.idType} onChange={e=>{setF({...f,idType:e.target.value,idNumber:''});setIdImage('');setImgInfo('')}}>
     <option>NIN</option><option>Voter's card</option><option>International passport</option></select></label>
    <label>Name on ID<input className="input" placeholder="Exactly as written on the ID" value={f.idName} onChange={e=>setF({...f,idName:e.target.value})}/></label>
    {f.idType==='NIN'
     ?<label>NIN number<input className="input" inputMode="numeric" maxLength={11} placeholder={p?.idLast4&&normalizeType(p?.idType||'')==='NIN'?'Saved, ending in '+p.idLast4+' — enter only to change':'Enter all 11 digits'} value={f.idNumber} onChange={e=>setF({...f,idNumber:e.target.value.replace(/\D/g,'').slice(0,11)})}/>
       <span className="help">{f.idNumber.length}/11 digits</span></label>
     :<label>{f.idType==='International passport'?'Passport number':'Voter identification number (VIN)'}<input className="input" maxLength={20} placeholder={p?.idLast4&&normalizeType(p?.idType||'')===f.idType?'Saved, ending in '+p.idLast4+' — enter only to change':'Enter the number on the card'} value={f.idNumber} onChange={e=>setF({...f,idNumber:e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,20)})}/></label>}
   </div>
   {needsImage&&<div style={{marginTop:14}}>
    <label>Photo of your {f.idType==='NIN'?'NIN card or slip':f.idType==='International passport'?'international passport data page':"voter's card"}
     <input className="input" type="file" accept="image/*" onChange={e=>pickImage(e.target.files?.[0])}/></label>
    <p className="help">Take a clear photo. It is compressed automatically to a maximum of 100KB before uploading, so large phone photos are fine.{p?.hasIdImage&&normalizeType(p?.idType||'')===f.idType?' A photo is already saved; upload a new one only to replace it.':''}</p>
    {imgInfo&&<p className="help">{imgInfo}</p>}
    {idImage&&<img src={idImage} alt="ID preview" style={{maxWidth:320,width:'100%',borderRadius:12,border:'1px solid var(--line)'}}/>}
   </div>}
   <p className="help">🔒 We never store your full ID number. It is converted to a secure code used only to prevent duplicate accounts. Only the last 4 digits are shown.</p>
  </section>
  {msg&&<p className={ok?'pf-ok':'err'}>{msg}</p>}
  <button className="btn big pf-save" disabled={busy}>{busy?<><Loader/> Saving...</>:'Save profile'}</button>
 </form>
}
