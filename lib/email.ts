import crypto from 'crypto'
export const makeToken=()=>crypto.randomBytes(32).toString('hex')
export const hashToken=(t:string)=>crypto.createHash('sha256').update(t).digest('hex')
export async function sendVerificationEmail(email:string,token:string){
 const key=process.env.RESEND_API_KEY
 const url=(process.env.NEXT_PUBLIC_APP_URL||'https://reachearn.vercel.app')+'/verify-email?token='+token
 if(!key){console.log('RESEND_API_KEY not set. Verification link for',email,url);return false}
 const r=await fetch('https://api.resend.com/emails',{method:'POST',
  headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
  body:JSON.stringify({from:process.env.EMAIL_FROM||'ReachEarn <onboarding@resend.dev>',to:[email],
   subject:'Verify your ReachEarn email',
   html:'<p>Welcome to ReachEarn.</p><p><a href="'+url+'">Click here to verify your email</a>. This link expires in 24 hours.</p>'})})
 return r.ok
}
