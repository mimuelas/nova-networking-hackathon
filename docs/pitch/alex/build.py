"""Build the self-contained pitch (pitch.html) and its PDF backup (pitch.pdf).

Usage: python -I docs/pitch/alex/build.py [path-to-chrome]
pitch.src.html + archivo-latin.woff2 (Archivo, OFL, from Google Fonts) + alex.png + ../qr.svg -> pitch.html,
a single file with everything inlined: no network, no relative or absolute paths, so it opens on any computer. The PDF is printed with headless Chrome (final state of every slide).
"""
import base64, pathlib, re, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
MARK = ('<svg class="mark" viewBox="0 0 220 140" aria-hidden="true">'
        '<circle class="ring l" cx="72.5" cy="70" r="60"/><circle class="ring r" cx="147.5" cy="70" r="60"/>'
        '<circle class="spark" cx="110" cy="70" r="14.5"/></svg>')

def main():
    src = (HERE / "pitch.src.html").read_text(encoding="utf-8")
    font = base64.b64encode((HERE / "archivo-latin.woff2").read_bytes()).decode()
    alex = base64.b64encode((HERE / "alex.png").read_bytes()).decode()
    app = base64.b64encode((HERE / "app.jpg").read_bytes()).decode()
    qr = (HERE.parent / "qr.svg").read_text(encoding="utf-8")
    qr = qr[qr.index("<svg"):].replace("<svg ", '<svg role="img" aria-label="QR code to reinet-working.vercel.app/app" ', 1)
    out = src.replace("{{FONT}}", font).replace("{{MARK}}", MARK).replace("{{QR}}", qr).replace("{{ALEX}}", alex).replace("{{APP}}", app)
    # Nothing may be loaded from disk or the network: only data: URIs (links to https pages are fine).
    assert not re.search(r'src="(?!data:)|<link\b|url\((?![\'"]?(data:|#))', out), "external resource left in pitch.html"
    html = HERE / "pitch.html"
    html.write_text(out, encoding="utf-8", newline="\n")
    mac = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    chrome = sys.argv[1] if len(sys.argv) > 1 else (mac if pathlib.Path(mac).exists() else "google-chrome")
    subprocess.run([chrome, "--headless=new", "--disable-gpu", "--no-sandbox", "--no-pdf-header-footer",
                    "--virtual-time-budget=4000", f"--print-to-pdf={HERE / 'pitch.pdf'}", html.as_uri()],
                   check=True, capture_output=True)
    print(html.name, "pitch.pdf")

if __name__ == "__main__":
    main()
