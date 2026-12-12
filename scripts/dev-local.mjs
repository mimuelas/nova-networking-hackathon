// Local stand-in for `vercel dev`, for machines where it cannot start (on Windows without developer mode it
// fails with EPERM when it creates symlinks). Dev only; production is Vercel.
//   npm run dev:local                        http://localhost:4173 (the port registered in the Google OAuth client)
//   node scripts/dev-local.mjs 4180 8770     other ports: web, Python functions
// Serves prototypes/ statically, runs the Node functions of api/ in-process and proxies the Python ones
// (api/*.py) to scripts/pydev.py, which it starts itself. Reads .env from the repo root.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = +process.argv[2] || 4173, pyPort = +process.argv[3] || 8767;

const envFile = path.join(repo, ".env");
for (const line of fs.existsSync(envFile) ? fs.readFileSync(envFile, "utf-8").split(/\r?\n/) : []) {
  const m = line.match(/^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
  if (m && m[2] && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const py = spawn("python", ["-I", path.join(repo, "scripts", "pydev.py"), String(pyPort)], { stdio: "inherit", env: process.env });
process.on("exit", () => py.kill());
process.on("SIGINT", () => process.exit(0));

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".webmanifest": "application/manifest+json", ".woff2": "font/woff2",
};
const web = path.join(repo, "prototypes");

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname.startsWith("/api/")) {
    const name = url.pathname.slice(5);
    const js = path.join(repo, "api", name + ".js");
    if (/^[a-z][\w-]*$/.test(name) && fs.existsSync(js)) {
      // a Node function: the request and response get the helpers Vercel adds (body, query, status, json)
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString("utf-8");
      try { req.body = raw ? JSON.parse(raw) : {}; } catch { req.body = raw; }
      req.query = Object.fromEntries(url.searchParams);
      res.status = (c) => { res.statusCode = c; return res; };
      res.json = (o) => { res.setHeader("Content-Type", "application/json; charset=utf-8"); res.end(JSON.stringify(o)); };
      res.send = (s) => res.end(s);
      try {
        const mod = await import(pathToFileURL(js).href + "?v=" + fs.statSync(js).mtimeMs); // an edited route reloads; its api/_*.js helpers need a restart
        await mod.default(req, res);
      } catch (e) {
        console.error(e);
        if (!res.headersSent) res.statusCode = 500;
        res.end();
      }
      return;
    }
    // a Python function
    const p = http.request({ host: "127.0.0.1", port: pyPort, path: req.url, method: req.method, headers: req.headers }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    p.on("error", () => { res.statusCode = 502; res.end('{"error":"python functions not running"}'); });
    req.pipe(p);
    return;
  }
  if (url.pathname === "/") { res.writeHead(302, { Location: "/app/" }); return res.end(); }
  let f = path.join(web, decodeURIComponent(url.pathname));
  if (!f.startsWith(web)) { res.statusCode = 404; return res.end("not found"); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { res.statusCode = 404; return res.end("not found"); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log(`ReiNet dev on http://localhost:${port} (Python functions on ${pyPort})`));
