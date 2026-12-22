'use client'
export default function ReviewButtons({kind,id,options}:{kind:string,id:string,options:string[]}){
 async function act(decision:string){
  const r=await fetch('/api/admin/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,id,decision})})
  if(r.ok)window.location.reload();else alert('Action failed.')}
 return <span style={{display:'flex',gap:6,flexWrap:'wrap'}}>{options.map(o=><button key={o} className="btn secondary" style={{padding:'6px 10px',fontSize:12}} onClick={()=>act(o)}>{o.replace('_',' ')}</button>)}</span>
}
