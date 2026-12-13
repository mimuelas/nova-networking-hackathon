![ReiNet: Don't write to strangers. Ask their agent.](docs/img/hero.jpg)

# ReiNet

**Don't write to strangers. Ask their agent.**

Every person has an agent that knows what they want now and what they offer. You tell your agent what you need. It asks only the people who fit, and nobody gets a message until both sides say yes.

Built at the Claude Community × Nova hackathon «Reinventing Networking in the AI Era» (Nova House, Madrid, 11–13 December 2026).

**Live:** https://reinet-working.vercel.app/app/

[![Watch the one-minute video](docs/img/video-poster.jpg)](docs/media/reinet_1min.mp4)

*One-minute video. Click to open.*

## The problem

![Alex needs a co-founder: 100 of 200 rate their network 1 or 2 out of 5](docs/img/problem.jpg)

Alex is a founder who needs a co-founder. Today he searches LinkedIn, writes to strangers and waits. The right person might be in the same room, and neither of them knows it.

The figures come from the challenge kit: 200 real anonymised profiles with simulated answers. They are not market data.

## How it works

![Architecture: channels, sources, onboarding, matching, data](docs/img/how-it-works.jpg)

1. **It finds you.** Public sources are read live, and every fact keeps its source.
2. **You say what you want.** In your own words, to your agent.
3. **Code decides who fits.** A deterministic Python engine picks the candidates and explains why. Claude then reads each finalist in full and writes.
4. **Double yes.** Nobody's contact channel is shown until both people say yes.

## The product

![Your agent, on top of the networks you already use](docs/img/product.jpg)

- **Mobile web app**, in Spanish and English.
- **Your own chatbot.** One personal address adds your ReiNet agent to Claude, ChatGPT, Grok Bot or Muse.
- **Sources with their link.** LinkedIn, the open web, Nova Recruiter lists and Luma events.
- **You send, not the agent.** It prepares the message and you decide.

### What is real today and what is not

| Works in production | Simulated or not built yet |
|---|---|
| Looking a person up by name, with sources | The other person's agent: today it is simulated from public data |
| The matching engine and the reasons for each match | Payments |
| Chat with your agent, streamed | The always-on watcher (coded, not scheduled) |
| Google sign-in and Gmail drafts | Verified identity and consent of people outside the room |
| The remote MCP server for chatbots | |

## Business

![Free to start. You pay only when the other person says yes.](docs/img/business.jpg)

Having an agent is free. You pay only when the other person says yes. Prices are our proposal, not validated yet.

## Roadmap

| When | What |
|---|---|
| **Next month** · Pilot with this community | Real people claim their agent and correct what it knows. Verified identity, consent and a delete button (GDPR). Count useful connections, asking both people. |
| **Months 2 to 3** · A sharper product | Calendar, Notion and WhatsApp connected. Always-on watcher that alerts only when something new fits. More live sources, cached to cut the cost per search. |
| **Months 4 to 6** · Launch | Daily match limit and in-app payments. Events and communities as the way in, starting with Nova. Beyond Madrid, one community at a time. |

## Stack

| Layer | What |
|---|---|
| Front | Static HTML, CSS and JavaScript in `prototypes/app/`, no build step |
| Agent | Claude through the Anthropic SDK, Node functions in `api/*.js` |
| Engine | Python, standard library, in `reinet/motor/`, served by `api/*.py` |
| Data | Supabase: Postgres, Google auth and row-level security |
| Sources | Apify and Unipile (LinkedIn), Firecrawl (web), Nova Recruiter API, Luma |
| Hosting | Vercel serverless, Node and Python |

## Run it

```bash
npm install
npm run dev            # the app and the functions on http://localhost:4173
npm run dev:local      # local run without Vercel
npm run test:engine    # tests of the matching engine
```

The keys go in `.env`, which is never committed. The list of variables is in [docs/migracion-vercel.md](docs/migracion-vercel.md).

## Repository layout

| Path | What is there |
|---|---|
| `prototypes/app/` | The mobile web app |
| `api/` | Serverless functions: chat, MCP server, requests, engine |
| `reinet/motor/` | The matching engine and the live readers |
| `reinet/tests/` | Engine tests |
| `supabase/` | Database migrations |
| `docs/pitch/` | The decks |
| `docs/` | Research, business model and the team's working notes ([docs/notas-internas.md](docs/notas-internas.md)) |

## Team

**Alex Aguirre** · **Miguel Muelas Tenorio** · **Angels Gutierrez**

Team ReiNet, Claude Community × Nova hackathon, Madrid, December 2026.
