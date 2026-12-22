import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import ProfileForm from '@/components/ProfileForm'
export const dynamic='force-dynamic'
export default async function Page(){const user=await currentUser();if(!user)redirect('/login')
 return <ProfileForm p={{...user.profile,email:user.email}}/>}
