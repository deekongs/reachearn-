import { NextResponse } from 'next/server'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
export async function POST(){const user=await currentUser();if(!user)return NextResponse.json({error:'Log in first.'},{status:401});await db.notification.updateMany({where:{userId:user.id,read:false},data:{read:true}});return NextResponse.json({ok:true})}
