
'use client'
import { useMemo,useState } from 'react'
import CampaignActions from './CampaignActions'
const FILTERS:[string,string][]=[['ALL','All'],['DRAFT','Drafts'],['SUBMITTED','Pending review'],['APPROVED','Live'],['PAUSED','Paused'],['REJECTED','Rejected'],['INFO_REQUESTED','Changes requested']]
const label=(s:string)=>s==='APPROVED'?'LIVE':s==='SUBMITTED'?'PENDING REVIEW':s.replace('_',' ')
export default function CampaignList({campaigns,mode}:{campaigns:any[],mode:'mine'|'all'}){
 const [filter,setFilter]=useState('ALL');const [q,setQ]=useState('')
 const shown=useMemo(()=>campaigns.filter(c=>
  (filter==='ALL'||c.status===filter)&&
  (c.title+' '+(c.ownerName||'')+' '+(c.ownerEmail||'')+' '+c.category).toLowerCase().includes(q.toLowerCase())
 ),[campaigns,filter,q])
 const count=(s:string)=>campaigns.filter(c=>c.status===s).length
 return <div>
  <section className="campaign-stats">
   <div className="card"><h3>Total</h3><div className="stat">{campaigns.length}</div></div>
   <div className="card"><h3>Drafts</h3><div className="stat">{count('DRAFT')}</div></div>
   <div className="card"><h3>Pending review</h3><div className="stat">{count('SUBMITTED')}</div></div>
   <div className="card"><h3>Live</h3><div className="stat">{count('APPROVED')}</div></div>
  </section>
  <div className="campaign-toolbar">
   <input className="input" placeholder="Search title, category or creator..." value={q} onChange={e=>setQ(e.target.value)}/>
  </div>
  <div className="chip-row" style={{marginBottom:18}}>
   {FILTERS.map(([v,l])=><button key={v} type="button" className={'chip'+(filter===v?' on':'')} onClick={()=>setFilter(v)}>{l}</button>)}
  </div>
  {shown.length===0?<div className="card empty"><div className="icon">▦</div><h3>No campaigns here</h3>
   <p className="muted">{mode==='mine'?'Create a campaign or change the filter.':'Nothing matches this filter yet.'}</p></div>:
  <div className="campaign-grid">{shown.map(c=>
   <article className="campaign-card" key={c.id}>
    <div className="campaign-card-top">
     <span className="market-cat">{c.category}</span>
     <span className={'status-pill status-'+c.status.toLowerCase()}>{label(c.status)}</span>
    </div>
    <h3>{c.title}</h3>
    <p className="muted excerpt">{c.description}</p>
    {mode==='all'&&<p className="muted">By <b>{c.ownerName||'Creator'}</b><br/>{c.ownerEmail}</p>}
    <div className="campaign-meta">
     <span>{c.rewardAmountNgn?'₦'+Number(c.rewardAmountNgn).toLocaleString()+' '+(c.rewardUnit||''):c.commissionPercent?c.commissionPercent+'% commission':c.campaignType.replace('_',' ')}</span>
     <span>{c.joined} joined</span>
     <span>{c.submissions} submission{c.submissions===1?'':'s'}</span>
     {c.reports>0&&<span>{c.reports} pending reports</span>}
    </div>
    <p className="muted campaign-dates">{new Date(c.startDate).toLocaleDateString('en-NG')} to {new Date(c.endDate).toLocaleDateString('en-NG')} · Updated {new Date(c.updatedAt).toLocaleDateString('en-NG')}</p>
    {c.reviewerNote&&<p className="qualify">{c.reviewerNote}</p>}
    {mode==='mine'||c.isMine?<CampaignActions id={c.id} status={c.status}/>:
     <div className="campaign-actions">
      {c.status==='APPROVED'&&<a className="btn secondary" href={'/marketplace/'+c.id}>View live</a>}
      <a className="btn secondary" href="/dashboard?section=campaign-review">Review queue</a>
     </div>}
   </article>)}
  </div>}
 </div>
}
