import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { rewardLabel } from '@/lib/campaigns'

export const dynamic = 'force-dynamic'

const ICONS: Record<string, string> = {
  Business: '💼',
  Education: '🎓',
  Entertainment: '🎬',
  Finance: '💰',
  Food: '🍔',
  Health: '🏥',
  Music: '🎵',
  Religion: '⛪',
  Shopping: '🛍️',
  Sports: '⚽',
  Technology: '💻',
  Travel: '✈️',
}

const HOW_IT_WORKS = [
  {
    number: '01',
    icon: '🔎',
    title: 'Find a campaign',
    description:
      'Explore the marketplace, review the requirements, and join campaigns that suit your interests and social channels. Your referral code is generated when you join.',
  },
  {
    number: '02',
    icon: '📲',
    title: 'Share and submit proof',
    description:
      'Publish the approved campaign content on your channels, then submit your post link or screenshot as evidence of completion.',
  },
  {
    number: '03',
    icon: '🎉',
    title: 'Get approved and earn',
    description:
      'The campaign creator reviews your submission. Once it is approved, the reward is recorded in your earnings.',
  },
]

export default async function Page() {
  const user = await currentUser().catch(() => null)
  const now = new Date()

  const featured = await (db as any).campaign
    .findMany({
      where: {
        status: 'APPROVED',
        startDate: { lte: now },
        endDate: { gte: now },
      },
      include: {
        owner: { include: { profile: true } },
        _count: { select: { participations: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 6,
    })
    .catch(() => [])

  const liveCount = await (db as any).campaign
    .count({ where: { status: 'APPROVED' } })
    .catch(() => 0)

  const memberCount = await db.user.count().catch(() => 0)

  return (
    <main className="wrap home">
      <section className="hero home-hero" aria-labelledby="home-title">
        <div className="hero-badge">
          <span aria-hidden="true">🇳🇬</span>
          Nigeria&apos;s campaign rewards platform
        </div>

        <h1 id="home-title">
          Promote campaigns.
          <br />
          <span className="grad">Reach people. Earn rewards.</span>
        </h1>

        <p>
          ReachEarn connects approved advertisers with verified members who
          share campaigns across WhatsApp, Facebook, Instagram, TikTok, X and
          more, and earn for real, verified results.
        </p>

        <div className="hero-actions">
          {user ? (
            <>
              <a className="btn big" href="/dashboard">
                Go to dashboard <span aria-hidden="true">→</span>
              </a>
              <a className="btn secondary big" href="/marketplace">
                Browse marketplace
              </a>
            </>
          ) : (
            <>
              <a className="btn big" href="/register">
                Create free account <span aria-hidden="true">→</span>
              </a>
              <a className="btn secondary big" href="/advertiser/apply">
                Advertise with us
              </a>
            </>
          )}
        </div>

        <div className="hero-stats" aria-label="ReachEarn platform statistics">
          <div>
            <b>{liveCount}</b>
            <span>Approved campaigns</span>
          </div>
          <div>
            <b>{memberCount}</b>
            <span>Registered members</span>
          </div>
          <div>
            <b>9</b>
            <span>Supported channels</span>
          </div>
          <div>
            <b>Reviewed</b>
            <span>Every campaign checked</span>
          </div>
        </div>
      </section>

      <section className="home-section" aria-labelledby="how-title">
        <h2 id="how-title">How ReachEarn works</h2>
        <p className="muted home-sub">
          Three straightforward steps, whether you are here to earn or advertise.
        </p>

        <div className="grid">
          {HOW_IT_WORKS.map((step) => (
            <article className="card lift" key={step.number}>
              <div className="icon" aria-hidden="true">
                {step.icon}
              </div>
              <span className="badge">STEP {step.number}</span>
              <h3>{step.title}</h3>
              <p className="muted">{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="home-section" aria-labelledby="live-title">
          <div className="campaign-head">
            <div>
              <h2 id="live-title">Live campaigns</h2>
              <p className="muted">
                Approved campaigns currently available to join.
              </p>
            </div>
            <a className="btn secondary" href="/marketplace">
              Explore all campaigns <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="grid market-grid">
            {featured.map((campaign: any) => {
              const description =
                typeof campaign.description === 'string'
                  ? campaign.description
                  : ''

              return (
                <article className="market-card" key={campaign.id}>
                  <div className="market-cover">
                    <span className="market-icon" aria-hidden="true">
                      {ICONS[campaign.category] || '📣'}
                    </span>
                    <span className="market-cat">{campaign.category}</span>
                    <span className="market-reward">
                      {rewardLabel(campaign)}
                    </span>
                  </div>

                  <div className="market-body">
                    <h3>{campaign.title}</h3>
                    <p className="muted excerpt">{description}</p>

                    <div className="market-meta">
                      <span>
                        <span aria-hidden="true">👤</span>{' '}
                        {campaign.owner.profile?.displayName ||
                          'Verified advertiser'}
                      </span>
                      <span>
                        <span aria-hidden="true">👥</span>{' '}
                        {campaign._count.participations} joined
                      </span>
                      <span>
                        <span aria-hidden="true">⏳</span> Ends{' '}
                        {new Date(campaign.endDate).toLocaleDateString(
                          'en-NG',
                          { day: 'numeric', month: 'short' },
                        )}
                      </span>
                    </div>

                    <div className="card-action">
                      <a
                        className="btn secondary"
                        href={`/marketplace/${campaign.id}`}
                        aria-label={`View details for ${campaign.title}`}
                      >
                        View campaign details <span aria-hidden="true">→</span>
                      </a>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}

      <section className="home-section" aria-labelledby="audience-title">
        <h2 id="audience-title">A platform built for both sides</h2>
        <p className="muted home-sub">
          Helping members earn from genuine opportunities while helping
          advertisers reach more people.
        </p>

        <div className="grid">
          <article className="card lift">
            <div className="icon" aria-hidden="true">📣</div>
            <h3>For members</h3>
            <p className="muted">
              Earn fixed cash rewards or non-monetary rewards like data and
              airtime for verified results. See the qualifying conditions
              before you join, so you know what is expected.
            </p>
            <div className="card-action">
              <a className="btn" href={user ? '/marketplace' : '/register'}>
                {user ? 'Browse campaigns' : 'Start earning'}
              </a>
            </div>
          </article>

          <article className="card lift">
            <div className="icon" aria-hidden="true">🎯</div>
            <h3>For advertisers</h3>
            <p className="muted">
              Reach real people through trusted personal networks. Set your
              reward, paid-per rule and qualifying conditions, then approve
              genuine completions.
            </p>
            <div className="card-action">
              <a className="btn" href="/advertiser/apply">
                Advertise with us
              </a>
            </div>
          </article>

          <article className="card lift">
            <div className="icon" aria-hidden="true">🛡️</div>
            <h3>Verification and fairness</h3>
            <p className="muted">
              Progressive verification, admin review of every campaign,
              reporting controls and transparent submission tracking help
              protect the community.
            </p>
            <div className="card-action">
              <a className="btn secondary" href="/verification">
                How verification works
              </a>
            </div>
          </article>
        </div>
      </section>

      <section className="home-section" aria-labelledby="faq-title">
        <h2 id="faq-title">Frequently asked questions</h2>
        <div className="faq">
          <details>
            <summary>How do I earn on ReachEarn?</summary>
            <p className="muted">
              Register, join an approved campaign, share it on your channels,
              and submit your post link or screenshot. When the creator
              approves your submission, the reward is recorded to your
              earnings.
            </p>
          </details>
          <details>
            <summary>What campaign types are there?</summary>
            <p className="muted">
              Fixed reward campaigns pay a stated naira amount per result, for
              example per signup or per sale. Non-monetary campaigns reward
              things like data or airtime. Free campaigns are voluntary, for
              community or awareness causes.
            </p>
          </details>
          <details>
            <summary>Who can advertise?</summary>
            <p className="muted">
              Businesses and creators who apply and are approved by admin.
              Every campaign is also reviewed before it goes live in the
              marketplace.
            </p>
          </details>
          <details>
            <summary>Why do I need verification?</summary>
            <p className="muted">
              Verification helps keep the platform fair. Email and phone
              verification unlock joining campaigns, while government ID
              verification is required for higher-risk actions such as
              withdrawals.
            </p>
          </details>
          <details>
            <summary>Can I join my own campaign?</summary>
            <p className="muted">
              No. Campaign creators cannot join, submit completion for, or
              approve submissions on their own campaigns.
            </p>
          </details>
        </div>
      </section>

      <section className="home-cta" aria-labelledby="cta-title">
        <h2 id="cta-title">Ready to reach people and earn?</h2>
        <p>
          Join ReachEarn for free, or apply to advertise your business to
          verified members.
        </p>
        <div className="hero-actions">
          <a className="btn big" href={user ? '/marketplace' : '/register'}>
            {user ? 'Browse campaigns' : 'Create free account'}
          </a>
          <a className="btn secondary big" href="/advertiser/apply">
            Advertise with us
          </a>
        </div>
      </section>
    </main>
  )
}
