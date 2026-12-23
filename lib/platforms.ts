
export const PLATFORMS:[string,string[]][]=[
 ['Facebook',['facebook.com','fb.com','fb.watch']],
 ['X',['x.com','twitter.com']],
 ['YouTube',['youtube.com','youtu.be']],
 ['LinkedIn',['linkedin.com']],
 ['TikTok',['tiktok.com']],
 ['Audiomack',['audiomack.com']],
 ['WhatsApp',['wa.me','whatsapp.com','chat.whatsapp.com']],
 ['Telegram',['t.me','telegram.me','telegram.org']],
 ['Instagram',['instagram.com']],
]
export function platformForLink(url:string):string|null{
 try{const host=new URL(url).hostname.replace(/^www\./,'').toLowerCase()
  for(const [name,domains] of PLATFORMS) if(domains.some(d=>host===d||host.endsWith('.'+d))) return name
 }catch(e){}
 return null
}
