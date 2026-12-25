// 구조화 데이터(JSON-LD) — 주소를 보고 페이지 종류를 정한다. 앱 정보는 apps.json 이 정본이라 페이지마다 따로 쓸 것이 없다
//   홈                    → Organization + WebSite
//   /about/               → AboutPage
//   /{slug}/              → SoftwareApplication (apps.json 에 있는 앱만)
//   /{slug}/calculator/   → WebApplication
//   그 밖(도움말·방침 등)  → 없음

// 구글이 받는 값만 쓴다(날씨 분류는 없다)
const CATEGORY = {
  "weather-road": "UtilitiesApplication",
  "realestate": "FinanceApplication",
  "daily-tool": "UtilitiesApplication",
  "learning": "EducationalApplication"
};

module.exports = function(d) {
  const { url, lang, title, description, site, apps, lastmod } = d;
  const orgId = site.url + "/#organization";
  const org = {
    "@type": "Organization",
    "@id": orgId,
    name: "Boolint",
    url: site.url + "/",
    logo: site.url + "/favicon-192.png",
    sameAs: site.sameAs
  };
  const free = { "@type": "Offer", price: "0", priceCurrency: lang === "ko" ? "KRW" : "USD" };
  const graph = [];

  if (url === "/" || url === "/en/") {
    graph.push({ ...org, description });
    graph.push({
      "@type": "WebSite",
      "@id": site.url + url + "#website",
      name: "Boolint",
      url: site.url + url,
      inLanguage: lang,
      publisher: { "@id": orgId }
    });
  } else if (url === "/about/" || url === "/en/about/") {
    graph.push({
      "@type": "AboutPage",
      name: title,
      description,
      url: site.url + url,
      inLanguage: lang,
      mainEntity: { ...org, description }
    });
  } else {
    const m = url.match(/^\/(?:en\/)?([a-z0-9]+)\/(calculator\/)?$/);
    const app = m && apps.find(a => a.slug === m[1]);
    if (!app) return "";
    const node = {
      "@type": m[2] ? "WebApplication" : "SoftwareApplication",
      name: m[2] ? title.split(" — ")[0] : (app.name[lang] || app.name.en),
      description,
      url: site.url + url,
      inLanguage: lang,
      applicationCategory: CATEGORY[app.category] || "UtilitiesApplication",
      operatingSystem: m[2] ? "Any" : app.platform.map(p => (p === "ios" ? "iOS" : "Android")).join(", "),
      offers: free,
      publisher: org
    };
    if (m[2]) {
      node.browserRequirements = "Requires JavaScript";
    } else {
      node.installUrl = ["https://play.google.com/store/apps/details?id=" + app.packageName]
        .concat(app.appStoreUrl || []);
    }
    if (app.icon && app.iconReady) node.image = site.url + app.icon;
    if (lastmod[url]) node.dateModified = lastmod[url].date;
    graph.push(node);
  }
  // "<" 를 바꿔 두면 문구에 </script> 가 들어와도 태그가 닫히지 않는다
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
};
