"""Build the story-led pitch decks (one per example) as HTML; print each to PDF with Edge.

Usage: python -I docs/pitch/build_decks.py [example ...]
Each deck shares deck.css and qr.svg. Version B (deck-b.html, waterfall as headline) is separate.
"""
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

PAIN = ("In the challenge kit's survey, 91 of 200 often get AI-written messages, "
        "and about 79 of 200 ignore or delete them.")
KIT_NOTE = "Kit figures: 200 real anonymised profiles with simulated answers. Not market data."
CLOSE_METRIC = "The number we measure from today: % of double yeses the other person accepts."
TEAM = "Alex Aguirre · Miguel Muelas Tenorio · Angels"

VERSIONS = {
    "alex-cto": {
        "title": "Alex needs a CTO",
        "h1": "Alex needs a <em>CTO</em>.",
        "problem": [
            "Alex is a founder. He needs a CTO who fits and wants in.",
            "Today: search LinkedIn, write to strangers, wait. The right person might be in this room, and neither of them knows it.",
        ],
        "payer": ("Who looks · pays", "Founders and freelancers",
                  "They hire, sell or need a co-founder. In the kit's simulated answers, 12 of 14 founders and 21 of 41 freelancers would pay."),
        "found": ("Who is found · free", "Everyone else", "Their agent lets through only what fits what they want now."),
        "ask": "A CTO with product and AI experience who wants equity, in Madrid.",
        "where": "His agent searches ReiNet (everyone who scanned this QR) and outside, with Nova lists and the public web.",
        "who": "Alex",
        "next_extra": "Nova as the outside source: its search agent fills candidate lists, ReiNet reads them through Nova's API.",
    },
    "karumi-fde": {
        "title": "Karumi needs a Forward Deployed Engineer",
        "h1": "Karumi needs a <em>Forward Deployed Engineer</em>.",
        "problem": [
            "Karumi (YC F25) builds an AI agent that runs live product demos on video calls. It is hiring Forward Deployed Engineers in Madrid.",
            "It already hires by watching people build an agent live. This weekend, this room is full of them, and neither side knows who fits.",
        ],
        "payer": ("Who looks · pays", "Startups that hire",
                  "Founders and hiring teams without a recruiter. In the kit's simulated answers, 18 of 32 people who hire would pay."),
        "found": ("Who is found · free", "Engineers",
                  "Their agent says yes only to roles that fit what they want now. No more spam."),
        "ask": "A Forward Deployed Engineer: agents and LLMs, ships with customers, Spanish and English, Madrid.",
        "where": "Its agent searches ReiNet (everyone who scanned this QR) and outside, with a Nova list: {nova}.",
        "who": "Karumi",
        "funnel": "Measured in production: 30 agents asked · 5 finalists in about 30 s",
        "next_extra": "Nova as the outside source: its search agent fills candidate lists, ReiNet reads them through Nova's API.",
    },
    "freelance-cliente": {
        "title": "Marta needs her first big client",
        "h1": "Marta needs her first <em>big client</em>.",
        "problem": [
            "Marta is a freelance product designer (example). She needs a client with a real budget this quarter.",
            "Today: cold messages to founders who never answer. The startup that needs her might be one table away.",
        ],
        "payer": ("Who looks · pays", "Freelancers and founders",
                  "They sell, hire or need a partner. In the kit's simulated answers, 21 of 41 freelancers and 12 of 14 founders would pay."),
        "found": ("Who is found · free", "Founders and teams",
                  "Their agent lets through only offers they need now, with a reason."),
        "ask": "A Seed or Series A startup in Madrid that needs a design system this quarter, with budget.",
        "where": "Her agent searches ReiNet (everyone who scanned this QR) and outside, with the public web and hiring posts.",
        "who": "Marta",
        "next_extra": "Signals from real posts (\u201cwe're looking for\u2026\u201d) wake her agent when a new client appears.",
    },
}


def deck(v, nova):
    top = '<div class="top"><span class="logo"><i></i>ReiNet</span><span>{}</span></div>'
    qr = ('<div class="qr"><img src="qr.svg" alt="QR code to reinet-blond.vercel.app/app">'
          '<b>Try it now</b><span>reinet-blond.vercel.app/app</span></div>')
    li = lambda items: "".join(f"<li>{x}</li>" for x in items)
    p_tag, p_h, p_txt = v["payer"]
    f_tag, f_h, f_txt = v["found"]
    who = v["who"]
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>ReiNet — {v['title']}</title>
<link rel="stylesheet" href="deck.css"></head><body>

<section class="slide">{top.format('1 · Problem')}
  <h1>{v['h1']}</h1>
  <ul>{li(v['problem'] + [PAIN])}</ul>
  <p class="note">{KIT_NOTE}</p>
</section>

<section class="slide">{top.format('2 · Users')}
  <h1>Two sides. One agent each.</h1>
  <div class="cols">
    <div class="card"><div class="tag pay">{p_tag}</div><h2>{p_h}</h2><p>{p_txt}</p></div>
    <div class="card"><div class="tag">{f_tag}</div><h2>{f_h}</h2><p>{f_txt}</p></div>
  </div>
  <p class="note">{KIT_NOTE}</p>
</section>

<section class="slide">{top.format('3 · Product')}
  <div class="split"><div>
    <h1>Your agent, on top of the networks you already use.</h1>
    <ol>
      <li>{who} asks: <b>\u201c{v['ask']}\u201d</b></li>
      <li>{v['where'].format(nova=nova)}</li>
      <li>It asks their agents in parallel and keeps the few who fit and whose agent says yes.<br><span class="funnel">{v.get('funnel', 'Example: 24 agents asked · 19 out · 5 finalists')}</span></li>
      <li>{who} swipes and matches. The other person accepts: <b>double yes</b>, and a button to their preferred channel.</li>
    </ol>
    <p class="note" style="margin-top:20px">People not on ReiNet yet get a provisional agent built from their public profile, marked as such. ReiNet never sends anything on its own.</p>
  </div>{qr}</div>
</section>

<section class="slide">{top.format('4 · Business')}
  <h1>Free to have an agent. You pay when they <em>say yes</em>.</h1>
  <div class="price">\u20ac29<small>per accepted connection · packs: 5 for \u20ac119, 25 for \u20ac490</small></div>
  <ul style="margin-top:32px">
    <li>You pay only when you win: the opposite of paying for messages nobody answers.</li>
    <li>In Nova Recruiter a credit is a candidate contacted; here it is someone who said yes.</li>
    <li>Why now: AI cold messages flood inboxes, and agents can now talk to agents (MCP).</li>
  </ul>
</section>

<section class="slide">{top.format('5 · Next')}
  <div class="split"><div>
    <h1>Don't write to strangers. <em>Ask their agent.</em></h1>
    <ul>
      <li>{v['next_extra']}</li>
      <li>Alerts in the tool you already use (Telegram today), with a link to the exact screen.</li>
      <li><b>{CLOSE_METRIC}</b></li>
    </ul>
    <p class="team" style="margin-top:40px">{TEAM}</p>
  </div>{qr}</div>
</section>
</body></html>
"""


def main(names, nova="Nova results pending"):
    for name in names or VERSIONS:
        html = HERE / f"deck-{name}.html"
        html.write_text(deck(VERSIONS[name], nova), encoding="utf-8", newline="\n")
        pdf = HERE / f"deck-{name}.pdf"
        subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                        "--virtual-time-budget=8000", f"--print-to-pdf={pdf}", html.as_uri()],
                       check=True, capture_output=True)
        print(pdf.name)


if __name__ == "__main__":
    args = sys.argv[1:]
    nova = next((a.split("=", 1)[1] for a in args if a.startswith("--nova=")), "Nova results pending")
    main([a for a in args if not a.startswith("--")], nova)
