# ReiNet — pitch, version B: waterfall enrichment as the headline (English)

Alternative to `PITCH_EN.md` (version A, the agent as the story), for the team to choose. Same case, same business, same demo; what changes is what goes first. Deck: `docs/pitch/deck-b.pdf` (printed from `docs/pitch/deck-b.html`). Spanish notes and pros and cons: `docs/guion.md`, section 4 bis.

## The line

> **Waterfall enrichment, live, for anyone. Every fact with its source, every intro with a yes.**

## The deck: 5 slides

1. **Problem — "LinkedIn tells Alex where people have been."** Alex is a founder looking for a CTO. Every database knows people's past jobs; none knows who wants in now. Enrichment tools tell you how to reach someone; nobody tells you who, and why now. So he writes to strangers, into inboxes already full of AI-written messages.
2. **Users — "Founders without a team."** Who looks pays: founders and freelancers with no sales or recruiting team (in the kit's simulated answers, 12 of 14 founders and 21 of 41 freelancers would pay; not market data). Who is found is free: they see what was read about them, with its source, fix it, and decide who gets through.
3. **Product, with the QR — "Waterfall enrichment, live, for anyone."**
   1. Type a name and pick the right profile. A namesake is never taken for you.
   2. Cascade: LinkedIn profile and posts, then web mentions (GitHub, talks, press). A second pass opens the best mentions in the background.
   3. **6.5–8.5 s and about $0.02 per person**, measured on 13/12 with five real people outside the room. Every fact with its source; mentions matched only by name are marked unverified.
   4. On top of it, Alex's agent asks the agents of those who fit. Double yes, then a button to their preferred channel.
4. **Business — "Reading a profile costs cents. You pay when they say yes."** €29 per accepted connection; packs of 5 for €119 and 25 for €490. Cost side: about $0.02 to read a profile and under €1 of model per credit (hypothesis). Quality metric: % of double yeses the other person accepts.
5. **Next, with the QR again — "Every fact with its source. Every intro with a yes."** Nova as the outside source (its search agent fills candidate lists, ReiNet reads them through Nova's API); at scale, the person's consent or official APIs, since LinkedIn's terms don't allow automated reading; measure the real acceptance rate, starting with this room.

## Demo (5 minutes in total, live)

Same timing as version A (`PITCH_EN.md`), with the emphasis moved: at 0:45, when the room scans the QR, the steps of the cascade appear on screen with their real time; point at the sources. Then Alex's request, the funnel and the double yes, shorter.

## Why this isn't "Firecrawl plus a prompt"

1. **Identity.** Deciding that a profile belongs to this person and not to a namesake is the hard part. Doubtful matches are dropped or marked. A gap beats a false fact.
2. **Fit is computed by code, not by the model.** Deterministic and tested; Claude only drafts and answers as the agent.
3. **Every fact has a source**, one tap away.

## What not to promise

- Nova does not search profiles live from ReiNet; in its test environment profiles arrive anonymised.
- Other people's agents answer from their public profile until the person joins ReiNet, marked as provisional.

## Who builds it

Team ReiNet: Alex Aguirre, Miguel Muelas Tenorio, Angels.
