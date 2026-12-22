import crypto from 'crypto'
import { cookies } from 'next/headers'
import { db } from './db'
export function hashPassword(p:string){const s=crypto.randomBytes(16).toString('hex');const h=crypto.scryptSync(p,s,64).toString('hex');return s+':'+h}
export function verifyPassword(p:string,stored:string){const [s,h]=stored.split(':');if(!s||!h)return false;const c=crypto.scryptSync(p,s,64);return crypto.timingSafeEqual(c,Buffer.from(h,'hex'))}
function sign(v:string){return crypto.createHmac('sha256',process.env.AUTH_SECRET||'dev-secret-change-me').update(v).digest('hex')}
export async function setSession(userId:string){const exp=Date.now()+1000*60*60*24*7;const v=userId+'.'+exp;const c=await cookies();c.set('re_session',v+'.'+sign(v),{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:60*60*24*7})}
export async function clearSession(){const c=await cookies();c.delete('re_session')}
export async function currentUser(){const c=await cookies();const raw=c.get('re_session')?.value;if(!raw)return null;const [id,exp,sig]=raw.split('.');if(!id||!exp||sig!==sign(id+'.'+exp)||Number(exp)<Date.now())return null;const u=await db.user.findUnique({where:{id},include:{profile:true}});if(!u||u.suspended)return null;return u}
export const inviteCode=()=>crypto.randomBytes(5).toString('hex').toUpperCase()
export const newId=()=>crypto.randomUUID()
