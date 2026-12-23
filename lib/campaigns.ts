export const CAMPAIGN_TYPES=[
 ['fixed_reward','Fixed reward'],
 ['non_monetary','Non-monetary reward'],
 ['free','Free'],
]
export const PAID_PER=['per click','per signup','per sale','per download','per completed task','per referral','flat reward']
export const ELIGIBILITY=[['open','Open to all members'],['contact_verified','Contact verified'],['id_verified','ID verified']]
export function rewardLabel(c:any):string{
 if(c.campaignType==='free') return 'Free'
 if(c.campaignType==='non_monetary') return c.rewardUnit||'Non-monetary reward'
 if(c.rewardAmountNgn) return '₦'+Number(c.rewardAmountNgn).toLocaleString()+(c.rewardUnit?' '+c.rewardUnit:'')
 return 'Fixed reward'
}
