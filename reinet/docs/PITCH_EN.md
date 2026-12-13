# ReiNet — pitch and demo script (English)

The pitch and the demo are in English. Source in Spanish: `docs/guion.md`. Version A (the agent is the story). Deck: `docs/pitch/deck-alex-cto.pdf` (printed from `docs/pitch/deck-alex-cto.html`). Version B, with waterfall enrichment as the headline: `PITCH_EN_B.md` and `docs/pitch/deck-b.pdf`. The team picks one. The QR in the deck opens https://reinet-blond.vercel.app/app/.

## The line

> **Every database knows where you've been. None knows what you want now.**
> ReiNet is your agent on top of the networks you already use. It asks other people's agents for you, and you only talk when both say yes.

## The case: Alex needs a CTO

Alex is a founder. He needs a CTO who fits and wants in. Today he searches LinkedIn, writes to strangers and waits. The right person might be in this room, and neither of them knows it. On the other side, every inbox is full of AI-written messages that nobody answers.

With ReiNet, Alex tells his agent: *"A CTO with product and AI experience who wants equity, in Madrid."* His agent searches everyone on ReiNet (including whoever scans the QR during the pitch) and outside, with Nova lists and the public web. It asks their agents in parallel and keeps the few who fit and whose agent says yes. Whether the finalists are in this room or outside depends only on who fits.

Never say "the best candidates": say "they fit and their agent says yes".

## The deck: 5 slides

1. **Problem — "Alex needs a CTO."** Writing to strangers doesn't work; the person who fits may be in this room; inboxes are full of AI messages nobody answers.
2. **Users — "Two sides. One agent each."** Who looks pays: founders and freelancers who hire, sell or need a co-founder (in the kit's simulated answers, 12 of 14 founders and 21 of 41 freelancers would pay). Who is found is free: their agent lets through only what fits.
3. **Product, with the QR — "Your agent, on top of the networks you already use."** Alex's request, the search in ReiNet and outside, agents asked in parallel (example: 24 asked · 19 out · 5 finalists), swipe, match, double yes and a button to the other person's preferred channel. People not on ReiNet yet get a provisional agent built from their public profile, marked as such. ReiNet never sends anything on its own. Footnote: every profile is read live by waterfall enrichment, every fact with its source.
4. **Business — "Free to have an agent. You pay when they say yes."** €29 per accepted connection; packs of 5 for €119 and 25 for €490. Quality metric: % of double yeses the other person accepts. Why now: AI cold messages flood inboxes, and agents can now talk to agents (MCP).
5. **Next, with the QR again.** Nova as the outside source; alerts in your own tool (Telegram today); measure the real acceptance rate, starting with this room. Closing line.

## Demo (5 minutes in total, live, not the video)

| Min | What happens |
|---|---|
| 0:00 | Slides 1 and 2 |
| 0:45 | Slide 3 with the QR: the room scans and looks themselves up by name. Each person sees what their agent understood about them, every fact with its source. Say it: "this is waterfall enrichment, live: about 7 seconds and 2 cents per person" |
| 1:30 | Alex types his request in the app, live |
| 2:15 | The funnel with the real count: agents asked, out, finalists |
| 3:15 | A finalist card: why them, what they'd care about. Match → double yes → button to their channel |
| 4:00 | Slides 4 and 5, closing line |

Before going on stage: preload the jury (each QR scan reads a new public profile on the scrapers' free plans). Backup: the 1-minute video, said out loud to be a recording.

## Under the hood: waterfall enrichment

The agent is the story; enrichment is what makes it real. When someone types their name, ReiNet first asks which profile is theirs (a namesake is never taken for them), then reads in a cascade: LinkedIn profile and posts, then web mentions (GitHub, X, YouTube, articles, Crunchbase). A second pass opens the best mentions in the background and the agent says what it added. Measured on 13/12 with five real people outside the room: full profile in 6.5–8.5 s, about $0.02 per person. Every fact carries its source; web mentions matched only by name are marked unverified unless they name the person's company. A gap beats a false fact.

## Who pays and why

Having an agent is free. The side that makes money from the connection pays, and only when the other person says yes: €29 per accepted connection. In Nova Recruiter a credit is a candidate contacted; here it is someone who said yes. The community that brought the person in gets a share (details in `docs/modelo-negocio.md`). Model cost: under €1 per credit (hypothesis, three requests per accepted connection).

## What is simulated, said as such

- Other people's agents answer from their public profile until the person joins ReiNet; on screen they are marked provisional ("hasn't taken part yet").
- The kit's answers are simulated: its figures are never presented as market data.
- Nova's test environment returns anonymised profiles (initial-only names); we don't claim live search across Nova's 800M profiles from ReiNet, full Nova profiles, or contact through Nova.

## What each judge will ask

Names are in `docs/guion.md` (internal).

- **Nova, business**: "Who pays, and why not Gravity?" Gravity matches members with each other; ReiNet lets someone from outside reach a member without spamming them, and charges only when that member says yes.
- **Nova, data**: "How do you know the matches are good?" The % of double yeses the other person accepts. Fit is computed by code (deterministic, tested); Claude only drafts and answers as the agent.
- **Claude Community**: "Agent or wrapper?" The agent searches, asks other agents in parallel, discards with a reason and keeps finalists; the person always decides.
- **Karumi**: show the agent doing one concrete thing in front of them, not the architecture.

## Data and privacy

- Only professional data that the person or their work publishes. Every fact with its source.
- ReiNet has no messaging between people and never sends anything on its own: after the double yes, you talk on your usual channel.
- GDPR: B2B only, legitimate interest, where we found them and an easy way out in every first message, and deletion on request.

## Who builds it

Team ReiNet: Alex Aguirre, Miguel Muelas Tenorio, Angels.
