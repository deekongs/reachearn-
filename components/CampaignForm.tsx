
'use client'
import { useState } from 'react'
import Loader from './Loader'
import { CAMPAIGN_CATEGORIES } from '@/lib/categories'
import { CAMPAIGN_TYPES,PAID_PER,ELIGIBILITY } from '@/lib/campaigns'
const CHANNELS=['WhatsApp','Facebook','Instagram','TikTok','X','Telegram','YouTube','LinkedIn','Audiomack','Offline']
export default function CampaignForm({initial}:{initial?:any}){
 const [f,setF]=useState<any>({campaignType:'fixed_reward',rewardUnit:'per signup',eligibilityLevel:'open',country:'Nigeria',categoryId:'',...(initial||{})})
 const [channels,setChannels]=useState<string[]>(initial?.requiredChannels||[])
 const [tasks,setTasks]=useState<any[]>(initial?.tasks?.length?initial.tasks:[{title:'',instructions:'',channel:'WhatsApp'}])
 const [msg,setMsg]=useState('');const [busy,setBusy]=useState('')
 async function submit(submitIt:boolean){if(busy)return;setBusy(submitIt?'submit':'draft');setMsg('')
  const r=await fetch('/api/campaigns',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...f,id:initial?.id||undefined,requiredChannels:channels,tasks,submit:submitIt})})
  const d=await r.json().catch(()=>({}))
  if(r.ok){window.location.href='/dashboard?section=campaigns';return}
  setBusy('');setMsg(d.error||'Failed.')}
 const inp=(k:string,label:string,type='text')=><label key={k}>{label}<input className="input" type={type} value={f[k]||''} onChange={e=>setF({...f,[k]:e.target.value})}/></label>
 return <form className="form" style={{maxWidth:720}} onSubmit={e=>e.preventDefault()}>
  <h1 style={{marginTop:0}}>{initial?.id?'Continue campaign':'Create campaign'}</h1>{initial?.status&&<p><span className="badge">{initial.status}</span>{initial.reviewerNote&&<span className="muted"> {initial.reviewerNote}</span>}</p>}
  {inp('title','Campaign title')}
  <label>Category<select className="input" value={f.categoryId} onChange={e=>setF({...f,categoryId:e.target.value})}><option value="" disabled>Choose a category</option>{CAMPAIGN_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label>
  {inp('objective','Objective')}
  <label>Description<textarea className="input" rows={4} value={f.description||''} onChange={e=>setF({...f,description:e.target.value})}/></label>
  <label>Campaign type<select className="input" value={f.campaignType} onChange={e=>setF({...f,campaignType:e.target.value,rewardUnit:e.target.value==='fixed_reward'?'per signup':''})}>{CAMPAIGN_TYPES.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
  {f.campaignType==='fixed_reward'&&<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:14}}>
   {inp('rewardAmountNgn','Reward (₦)','number')}
   <label>Paid per<select className="input" value={f.rewardUnit} onChange={e=>setF({...f,rewardUnit:e.target.value})}>{PAID_PER.map(p=><option key={p}>{p}</option>)}</select></label>
  </div>}
  {f.campaignType==='non_monetary'&&<label>Reward description<input className="input" placeholder="e.g. 1GB data, ₦500 airtime, free ebook" value={f.rewardUnit||''} onChange={e=>setF({...f,rewardUnit:e.target.value})}/></label>}
  {f.campaignType==='free'&&<p className="qualify">Free campaigns have no reward. Members join voluntarily, for example for community, charity or awareness campaigns.</p>}
  <label>Qualifying conditions<textarea className="input" rows={3} placeholder="Exactly what counts as a valid result?" value={f.qualifyingConditions||''} onChange={e=>setF({...f,qualifyingConditions:e.target.value})}/></label>
  <label>Who can join<select className="input" value={f.eligibilityLevel} onChange={e=>setF({...f,eligibilityLevel:e.target.value})}>{ELIGIBILITY.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
  <p><b>Required channels</b></p>
  <div style={{display:'flex',flexWrap:'wrap',gap:12,marginBottom:16}}>{CHANNELS.map(c=><label key={c} style={{fontWeight:400}}><input type="checkbox" checked={channels.includes(c)} onChange={e=>setChannels(e.target.checked?[...channels,c]:channels.filter(x=>x!==c))}/> {c}</label>)}</div>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:14}}>{inp('startDate','Start date','date')}{inp('endDate','End date','date')}</div>
  {inp('maxParticipants','Maximum participants (optional)','number')}
  <h3>Tasks</h3>
  {tasks.map((t,i)=><div key={i} className="card" style={{marginBottom:12}}>
   <label>Task title<input className="input" value={t.title} onChange={e=>setTasks(tasks.map((x,j)=>j===i?{...x,title:e.target.value}:x))}/></label>
   <label>Instructions<textarea className="input" rows={2} value={t.instructions} onChange={e=>setTasks(tasks.map((x,j)=>j===i?{...x,instructions:e.target.value}:x))}/></label>
   <label>Channel<select className="input" value={t.channel} onChange={e=>setTasks(tasks.map((x,j)=>j===i?{...x,channel:e.target.value}:x))}>{CHANNELS.map(c=><option key={c}>{c}</option>)}</select></label>
  </div>)}
  <p style={{display:'flex',gap:10,flexWrap:'wrap'}}><button type="button" className="btn secondary" onClick={()=>setTasks([...tasks,{title:'',instructions:'',channel:'WhatsApp'}])}>Add another task</button>{tasks.length>1&&<button type="button" className="btn secondary" onClick={()=>setTasks(tasks.slice(0,-1))}>Remove last task</button>}</p>
  {msg&&<p className="err">{msg.includes('/advertiser/activate')?<>{msg.replace('/advertiser/activate','')} <a href="/advertiser/activate" style={{textDecoration:'underline'}}>Pay activation fee →</a></>:msg}</p>}
  <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
   <button className="btn" disabled={!!busy} onClick={()=>submit(true)}>{busy==='submit'?<><Loader/> Submitting...</>:'Submit for approval'}</button>
   <button className="btn secondary" disabled={!!busy} onClick={()=>submit(false)}>{busy==='draft'?<><Loader/> Saving...</>:'Save draft'}</button>
  </div></form>
}
