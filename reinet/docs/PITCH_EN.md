# ReiNet — pitch and demo script (English)

The pitch and the demo are in English. The team's working docs (PROPUESTA_VALOR, ARQUITECTURA, FUENTES_ENRIQUECIMIENTO) stay in Spanish and are the source for this text.

## The line

> **ReiNet gives you the full profile of any professional: what they do, what they look for, what they offer and what to write to them. Every fact with its source.**
> For founders who hire, sell and look for a co-founder without a team.

Slide title: **Profile enrichment for founders without a team.**

## The problem, in one breath

A solo founder does four jobs: hiring, selling, finding a co-founder and talking to investors. All four start the same way: a list of names and the question "who do I write to, and what do I say?". Apollo and ContactOut tell you *how* to reach someone. Nobody tells you *who* and *why now*.

## The proof: this room

We preloaded **all 47 people in this room** (participants and jury) before the pitch:

| Source | What it gave us | People |
|---|---|---|
| BuilderBase | the bio each person wrote for the hackathon | 47 |
| LinkedIn, full profile | headline, career, education, skills, languages, recent posts, photo | 46 |
| Web research | personal site, GitHub repos, projects, hackathons, awards, talks, press | 43 |
| GitHub | bio and notable repos | 32 |
| Shared history | same university, same company or same event, between two people in the room | 17 overlaps |

Result: **1,090 sourced facts**, each with a link to where it came from. 9 people have a thin public profile, and the demo says so instead of making things up.

## Demo script (2 minutes)

1. **Scan the QR, tap your team, tap your name.** People are grouped by team, plus a Jury group, so nobody scrolls a list of 47.
2. **Connect once.** Add ReiNet to the AI you already use, like Shakers does: one URL for Claude or ChatGPT, one command for Claude Code. Then switch on what it can read, grouped as your people (Gmail, Calendar, LinkedIn connections, CRM), your work (LinkedIn, GitHub, site, Nova, Shakers), your events (tickets in your inbox, Luma) and your voice. One sign-in per app, through our own connectors, serves every agent. "Read my sources" ticks them off one by one.
3. **"This is what we understood about you."** Role, sectors, what you offer and what you look for, each with its source. You fix anything in place. If something is missing, it asks for one line.
4. **Three questions, as chips.** What for (clients and leads, hire, co-founder, investment, events and afterworks, role models), who, and when and where. Or say it in one sentence and the chips fill themselves.
5. **Your people, one line per goal.** Leads, Role models with their path stop by stop, Events this week, Hire with Nova's 500 profiles outside the room. Cards that match your answers say so.
6. **"Write message".** A first message from that reason, with where you found them and an easy way out (GDPR art. 14), a follow-up reminder, and the work email only on request. You send it.
7. **What Apollo has and we didn't:** your list with follow-ups and CSV export, signals from real posts ("we're looking for…"), and "enrich a list you already have".

## Why this isn't "Firecrawl plus a prompt"

1. **Identity.** Deciding that this GitHub belongs to this person, and not to someone with the same name, is the hard part. We dropped doubtful matches. A gap beats a false fact.
2. **The fit is computed by code, not by the model.** It's deterministic, tested (53 tests) and costs no tokens. Claude only drafts the message. That scales in cost.
3. **The fit is yours.** What you look for comes from what you already use (Shakers, Nova, your Claude) via MCP.
4. **Every fact has a source.** You can check it in one tap.

## What we learned from Karumi

Karumi (YC F25) runs its own isolated browsers (Daytona, Unikraft) and does **no third-party scraping**: no Firecrawl, Apify or Bright Data. For its customers' leads, enrichment comes from the CRM they already have, not from Apollo or ZoomInfo. Same lesson for us: **enrich from what the user already connects, and read the public web carefully, at human pace, one profile at a time.**

## Data and privacy

- Only professional data that the person or their work publishes. No personal email, phone or home address in this version.
- LinkedIn was read through our own logged-in browser, one profile at a time, for the people in this room, who agreed to the challenge. At scale this needs the person's consent or an official API: LinkedIn's terms don't allow automated reading.
- Work email only on request, when you are about to write, verified. Personal email and phone only if the person gives them.
- GDPR, done the way cold-email tools that survive in Europe do it: B2B only, legitimate interest with a written assessment, who you are and why in the first lines, where you found them and an easy way out in every first message, a do-not-contact list that is forever, one by one and never automated, and deletion after 90 days without a reply.

## Who builds it

Team ReiNet: Alex Aguirre, Miguel Muelas Tenorio, Angels.
