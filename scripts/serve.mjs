import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { extname, resolve, sep } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const port = Number(process.env.PORT || 4173);
const publicFiles = new Set(["index.html", "styles.css", "app.js", "projects.js", "theme.js", "assets/favicon.svg", "assets/profile.png"]);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname).replace(/^\/+/, "") || "index.html";
  } catch {
    res.writeHead(400).end("Bad request");
    return;
  }
  const path = resolve(root, pathname);
  if (!publicFiles.has(pathname) || !path.startsWith(root.endsWith(sep) ? root : root + sep)) {
    res.writeHead(404).end("Not found");
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" }).end("Method not allowed");
    return;
  }
  try {
    const body = await readFile(path);
    res.writeHead(200, { "Content-Type": types[extname(path)], "Cache-Control": "no-store" });
    res.end(req.method === "HEAD" ? undefined : body);
  } catch (error) {
    console.error(`Unable to serve ${pathname}:`, error);
    res.writeHead(500).end("Unable to read site file");
  }
});
server.on("error", (error) => { console.error(error); process.exitCode = 1; });
server.listen(port, "127.0.0.1", () => console.log(`Portfolio preview: http://127.0.0.1:${port}`));
