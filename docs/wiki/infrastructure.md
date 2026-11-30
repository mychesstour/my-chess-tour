# Infrastructure and server locations

Every outside service the app or its tooling depends on, what each one is for, and where its servers are. Use this page when you set up a new environment, choose the region for a new service, or update the privacy policy's cross-border transfer wording (see [error-monitoring.md](./error-monitoring.md), "Still open").

Regions were read from each provider's dashboard or API on **2026-11-27** unless a row says otherwise. A region that couldn't be confirmed is marked **unconfirmed**. Don't fill it in from memory.

## Runtime services

The app calls these while serving requests.

| Service | Used for | Staging | Production | Env vars |
| -- | -- | -- | -- | -- |
| **Netlify** (Functions) | Hosts the Next.js app: server rendering, route handlers, `src/proxy.ts` | `us-east-2` (Ohio, US) | `us-east-2` (Ohio, US) | none in code; sites `staging-mychesstour`, `mychesstour` |
| **Supabase** | Postgres, Auth, Storage (including the private `oku-documents` bucket) | `ap-southeast-1` (Singapore), project `mychesstour-staging` | `ap-southeast-2` (Sydney, Australia), project `mychesstour` | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLIC_KEY`, `SUPABASE_SECRET_KEY`, `DATABASE_URL` |
| **Upstash Redis** | Signup verification codes (15-minute expiry), rate limits | `ap-southeast-1` (Singapore), database `stirred-crane-91044` | **unconfirmed**: database `obliging-ghost-75666` belongs to an Upstash account the team account can't see | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` |
| **Resend** | Every email the app sends, including the auth emails (links come from `auth.admin.generateLink` and go out through Resend, not Supabase's mailer) | `ap-northeast-1` (Tokyo, Japan), domain `mychesstour.com` | Same domain and region | `RESEND_API_KEY`, `RESEND_FROM_EMAIL` |
| **CHIP Collect** | Registration and sponsor payments, plus the payment webhook | `gate.chip-in.asia` (shared host, sandbox keys) | `gate.chip-in.asia` | `CHIP_API_KEY`, `CHIP_BRAND_ID`, `CHIP_WEBHOOK_PUBLIC_KEY` |
| **CHIP Send** | Payouts, refunds and prize transfers, plus the payout webhook | `staging-api.chip-in.asia` | `api.chip-in.asia` | `CHIP_SEND_API_URL`, `CHIP_SEND_API_KEY`, `CHIP_SEND_API_SECRET`, `CHIP_SEND_WEBHOOK_PUBLIC_KEY` |
| **Sentry** | Error monitoring | US region (`us.sentry.io`) | US region | `NEXT_PUBLIC_SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_ENVIRONMENT`, `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT` |
| **PostHog** | Product analytics (cookieless, never identifies users) | US Cloud (`us.i.posthog.com`), one project for both sites | US Cloud | `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST` |
| **GitHub API** | Turns in-app bug reports into issues, reads releases for the changelog, receives the release webhook | US (github.com) | US | `GITHUB_TOKEN`, `GITHUB_WEBHOOK_SECRET` |
| **Lichess API** | FIDE player and rating lookups ([ADR 0029](../adr/0029-fide-players-come-from-the-lichess-api.md)), because Netlify can't reach ratings.fide.com | **unconfirmed** (public API, no account) | Same | none |

CHIP is a Malaysian provider, but it doesn't publish where its servers are. Ask CHIP before you write that location into the privacy policy.

## Build, CI and tooling

Nothing here handles user requests. Only the GitHub Actions jobs touch user data, and only through the app's own cron routes.

| Service | Used for | Location |
| -- | -- | -- |
| **GitHub Actions** | Tests (`tests.yml`), staging migrations (`staging-migrations.yml`), the scheduled cron calls, the staging redeploy on release (`release-deploy.yml`) | GitHub-hosted runners (US) |
| **Netlify build** | `next build`, triggered by a push or by the `NETLIFY_STAGING_BUILD_HOOK` build hook | Netlify build infrastructure |
| **Anthropic** (Claude Code Action) | `claude.yml` (PR and issue assistant) | US |
| **Google Fonts** | Cinzel and Lato through `next/font/google` | Downloaded at build time and served from our own domain, so visitors' browsers never call Google |

## DNS

`mychesstour.com` is registered at **Hostinger** (renews by 2027-02-25). The zone is moving from Netlify DNS to **Cloudflare** (free plan) in #797, because both the Workers hosting (#795) and Cloudflare Email Service (#243) need it there. The move changes who answers DNS, not where the site is served: the site records keep pointing at Netlify until #800 moves them to the Workers.

| | Netlify DNS (before #797) | Cloudflare (after #797) |
| -- | -- | -- |
| Nameservers | `dns1.p06.nsone.net` to `dns4.p06.nsone.net` (NS1, run by Netlify) | The two `*.ns.cloudflare.com` names Cloudflare assigns to the zone |
| DNSSEC | Off (no DS record at Hostinger) | On, with the DS record from Cloudflare added at Hostinger |
| CAA | None | None |

### Records

Read from Netlify DNS with `netlify api getDnsZones` on **2026-11-30**. Every record had a TTL of 3600.

| Name | Type | Value | Cloudflare proxy | For |
| -- | -- | -- | -- | -- |
| `mychesstour.com` | A | `75.2.60.5` | DNS only | Production site. Netlify redirects it to `www` |
| `www` | CNAME | `mychesstour.netlify.app` | DNS only | Production site (the Netlify site's primary domain) |
| `admin` | CNAME | `mychesstour.netlify.app` | DNS only | Production admin host |
| `staging` | CNAME | `staging-mychesstour.netlify.app` | DNS only | Staging site |
| `staging-admin` | CNAME | `staging-mychesstour.netlify.app` | DNS only | Staging admin host |
| `mychesstour.com` | MX | `10 mx.zoho.com`, `20 mx2.zoho.com`, `50 mx3.zoho.com` | n/a | Zoho Mail inboxes |
| `mychesstour.com` | TXT | `v=spf1 include:zohomail.com ~all` | n/a | SPF for mail sent from Zoho |
| `mychesstour.com` | TXT | `zoho-verification=zb75178626.zmverify.zoho.com` | n/a | Zoho domain verification |
| `zmail._domainkey` | TXT | `v=DKIM1; k=rsa; p=…` (Zoho Mail admin → Domains → DKIM) | n/a | Zoho DKIM |
| `send` | MX | `10 feedback-smtp.ap-northeast-1.amazonses.com` | n/a | Resend bounces (return-path domain) |
| `send` | TXT | `v=spf1 include:amazonses.com ~all` | n/a | Resend SPF |
| `resend._domainkey` | TXT | `p=…` (Resend → Domains → `mychesstour.com`) | n/a | Resend DKIM |
| `_dmarc` | TXT | `v=DMARC1; p=quarantine; rua=mailto:dmarc@mychesstour.com` | n/a | DMARC for both senders |
| `default._bimi` | TXT | `v=BIMI1; l=https://mychesstour.com/mct-logo-square.svg` | n/a | Brand logo in supporting inboxes |

Netlify DNS stores the five site records as type `NETLIFY`, which only Netlify understands; it answers them with the A records of Netlify's load balancers. Any other provider needs the records above, which are what Netlify documents for external DNS: a CNAME to the Netlify site for each subdomain, and an A record to Netlify's load balancer (`75.2.60.5`) on the apex. The apex can't be a CNAME in a zone file, because the MX and TXT records share that name.

### Rules

- **Keep the records that point at Netlify DNS only** (grey cloud) until #800. Netlify issues and renews the Let's Encrypt certificates for these hosts itself and has to see the requests directly. Proxying them through Cloudflare puts a second CDN in front of Netlify's and can stop renewals.
- **Don't edit records while the nameservers are changing.** The `.com` registry caches the NS delegation for two days, and that can't be lowered, so for up to two days some resolvers ask NS1 and some ask Cloudflare. Both must give the same answers.
- **Keep one SPF record per name.** A second `v=spf1` TXT on the same name makes SPF fail for every sender. When #243 adds Cloudflare Email Service, add its `include:` to the existing record on that name.
- **No CAA records.** If you add one, it must allow `letsencrypt.org` while Netlify serves any host, or certificate renewals fail.
- **Mail records go in exactly as exported.** Mail breaks without warning: an MX or DKIM mistake doesn't show on the site. Check mail delivery and a Resend email's headers after every change to them.

## Where personal data is stored

Users are mostly in Malaysia, but none of their data is stored there:

- **Australia:** the production database and file storage (profiles, registrations, payments, OKU documents, bank details).
- **Singapore:** staging data and the staging Redis. The production Redis is unconfirmed.
- **Japan:** email content and recipient addresses (Resend).
- **United States:** request processing (Netlify Functions), error events (Sentry), analytics events (PostHog).

The privacy policy currently lists only the US transfers (Sentry and PostHog). Section 7 still needs the Supabase, Netlify, Resend and Upstash entries. That's the open item in [error-monitoring.md](./error-monitoring.md).

## Known mismatches

- **Production database and app servers are on opposite sides of the Pacific.** The functions run in Ohio and the database is in Sydney, so every query from a server-rendered page or route handler pays a US–Australia round trip, often several per request. The two would ideally share a region. Decide whether to move the Netlify functions region (Site configuration → Functions; check whether the plan allows it) or the database. Moving the database means creating a new Supabase project and migrating to it.
- **Staging and production are in different Supabase regions** (Singapore and Sydney), so latency measured on staging won't match production.
- **The Resend region (Tokyo) matches neither database.** This matters less, because the email is sent once from the function and isn't on the page's critical path.

## How to re-check

| Service | Where the region is shown |
| -- | -- |
| Netlify | `netlify api listSites` → `functions_region`, or Site configuration → Functions |
| Supabase | Project settings → General → Region, or the Supabase MCP `list_projects` |
| Upstash | Console → database → Details → Region |
| Resend | Domains → domain → Region |
| Sentry | Organization settings → Data storage location (`us.sentry.io` means US) |
| PostHog | Project settings, or `api_host` in `project-get` (`us.i.posthog.com` means US Cloud) |
| DNS records | Cloudflare → `mychesstour.com` → DNS → Records. Before #797: `netlify api getDnsZones` |
| Nameservers, DNSSEC, registrar | `https://rdap.verisign.com/com/v1/domain/mychesstour.com` (`nameservers`, `secureDNS`, registrar entity) |
| What resolvers see | `nslookup -type=MX mychesstour.com 1.1.1.1` on Windows, which has no `dig`; or `https://dns.google/resolve?name=mychesstour.com&type=TXT` |

When a region changes, update this page and the privacy policy in the same PR.
