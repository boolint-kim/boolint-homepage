// 페이지별 마지막 수정일 → src/_data/lastmod.json (sitemap 의 lastmod, JSON-LD 의 dateModified)
// `npm run build` 가 부른다. <main> 안의 글자가 바뀐 페이지만 오늘 날짜로 올린다(CSS·헤더만 바뀌면 그대로).
// git 날짜나 빌드 시각을 쓰지 않는 이유: Cloudflare 는 매번 새로 받아 빌드해 모든 쪽이 같은 날짜가 될 수 있다.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const root = path.join(__dirname, "..");
const file = path.join(root, "src/_data/lastmod.json");
const old = JSON.parse(fs.readFileSync(file, "utf8"));
const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });

const sitemap = fs.readFileSync(path.join(root, "_site/sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>https:\/\/boolint\.com([^<]*)<\/loc>/g)].map(m => m[1]).sort();

const next = {};
const changed = [];
for (const url of urls) {
  const html = fs.readFileSync(path.join(root, "_site", url, "index.html"), "utf8");
  const main = (html.match(/<main[\s\S]*<\/main>/) || [html])[0];
  const text = main.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const hash = crypto.createHash("sha1").update(text).digest("hex").slice(0, 12);
  if (old[url] && old[url].hash === hash) { next[url] = old[url]; continue; }
  next[url] = { date: today, hash };
  changed.push(url);
}
const out = JSON.stringify(next, null, 2) + "\n";
if (out !== fs.readFileSync(file, "utf8")) fs.writeFileSync(file, out);
console.log(changed.length ? `[lastmod] ${today} 로 올림: ${changed.join(" ")}` : "[lastmod] 바뀐 페이지 없음");
