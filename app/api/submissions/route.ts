
import { NextResponse } from 'next/server'
import { currentUser,newId } from '@/lib/auth'
import { db } from '@/lib/db'
import { platformForLink } from '@/lib/platforms'
export async function POST(req:Request){
 const user=await currentUser()
 if(!user) return NextResponse.json({error:'Log in first.'},{status:401})
 const b=await req.json().catch(()=>({}))
 const campaignId=String(b.campaignId||''),note=String(b.note||'').trim()
 const linkUrl=String(b.linkUrl||'').trim(),imageData=String(b.imageData||'')
 const participation=await (db as any).participation.findFirst({where:{campaignId,userId:user.id},include:{campaign:true}})
 if(!participation) return NextResponse.json({error:'Join this campaign before submitting completion.'},{status:403})
 if(participation.campaign.ownerId===user.id) return NextResponse.json({error:'You cannot submit completion for your own campaign.'},{status:403})
 if(!linkUrl&&!imageData) return NextResponse.json({error:'Add a supported link or upload a screenshot image.'},{status:400})
 let platform=null
 if(linkUrl){platform=platformForLink(linkUrl)
  if(!platform) return NextResponse.json({error:'Unsupported link. Use Facebook, X, YouTube, LinkedIn, TikTok, Audiomack, WhatsApp, Telegram or Instagram.'},{status:400})}
 if(imageData&&(!imageData.startsWith('data:image/')||imageData.length>2600000))
  return NextResponse.json({error:'Image is too large. Use a smaller screenshot.'},{status:400})
 const pending=await (db as any).submission.findFirst({where:{campaignId,userId:user.id,status:'PENDING'}})
 if(pending) return NextResponse.json({ok:true,alreadySubmitted:true,id:pending.id})
 const sub=await (db as any).submission.create({data:{id:newId(),[STRIPPED]
 const ownerId=participation.campaign.ownerId
 const admins=await db.user.findMany({where:{role:{in:['ADMIN','SUPER_ADMIN']}}})
 const targets=[...new Set([ownerId,...admins.map(a=>a.id)])].filter(id=>id!==user.id)
 await Promise.allSettled(targets.map(id=>db.notification.create({data:{id:newId(),[STRIPPED] submission',body:'A member submitted completion for "'+participation.campaign.title+'".'}})))
 return NextResponse.json({ok:true,id:sub.id,platform})
}
