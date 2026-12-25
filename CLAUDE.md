# boolint.com 홈페이지

## ⏩ 현재 상태 (2026-10-15 — v2 재설계 완료·배포)

- **v2 재설계 Phase 0~4 완료** — 모든 페이지가 `layouts/v2.njk` 계열이다. 2026-10-15 `redesign` → main fast-forward 병합·배포 완료(`a522ac1`). 이후 작업은 main 에서.
- 설계·결정·함정의 정본은 **`docs/REDESIGN_V2_SPEC.md`** (§3 클래스 카탈로그, §5 앱 페이지 규격·매크로 계약, §9 한 쪽 이전 체크리스트, §11 함정, §13 결정 로그).
- **새 앱 페이지를 만들 때**는 `src/satpic/index.njk` 를 복사해 매크로에 내용만 채운다. 계산 사례는 `m.case`, 스크린샷 없는 앱은 `src/apttradechart/index.njk`, 원고 없는 앱은 stub(`src/finedustmap/index.njk`).

## 프로젝트 개요
- boolint.com 개발자 홈페이지 (앱 목록 + 앱별 소개/도움말)
- 배포: GitHub(`boolint-kim/boolint-homepage`) → Cloudflare Pages 자동 배포
- 도메인: boolint.com / www.boolint.com (Cloudflare DNS 관리)

## 앱 노출 정책

쇼츠 → 홈페이지 진입을 가정한 첫인상 집중 전략. **노출 26개(ko 25 + 영문 전용 1) + hidden 14개 = 40개**.

### 카테고리 (4개)

| 키 | 한국 홈 | 영어 홈 | 노출 수 (ko / en) |
|---|---|---|---|
| `weather-road` | 날씨·도로 라이브 | Weather & Road Live | 6 / 7 |
| `realestate` | 부동산·세금 | (영어 홈 제외) | 12 / 0 |
| `daily-tool` | 일상 도구·만들기 | Daily Tools & Maker | 5 / 3 |
| `learning` | 학습·교양 | Learning & Knowledge | 2 / 2 |

### 노출 앱 (apps.json 배열 순서 = 홈 표시 순서)

**weather-road**: satpic, camlocation, myweather, weathertw, **weatherus**(영어 홈만), myweathertw, finedustmap
**realestate** (12): mysalary, transtax, acqtax, gifttax, propertytax, junsewolse, realestatecal, seoullife, busanlife, apttradechart, officetradechart, imjang(임장비서, 2026-12-18 추가)
**daily-tool** (5): agemap, snapatlas, iconmixer, trail(숨은 길 지도, 한국 홈만 — 2026-12-18 추가), trendvideo(알고리즘 탈출, 한국 홈만 — koreaOnly)
**learning** (2): universedaily, englishnumber

- **weatherus(Weather Radar USA)는 영문 전용 앱** — 한국어 페이지가 없어 `showInKorean: false` 로 한국 홈에서만 뺐다(hidden 이 아니다. hidden 은 영어 홈까지 막는다).

### Featured 섹션

- 한국 홈 (6): satpic, camlocation, transtax, propertytax, seoullife, universedaily — 2026-10-15 weathertw(한국어 UI 없음) 대신 universedaily 로 교체. weathertw 는 영어 홈 featuredEn 만 유지
- 영어 홈 (5): satpic, camlocation, weathertw, weatherus, universedaily — 2열 그리드라 마지막 1개가 홀로 남는 3행 구조
- featured 앱은 자기 카테고리 섹션에도 그대로 표시 (중복 노출 OK).

## 기술 스택
- SSG: Eleventy (11ty) v3
- 템플릿: Nunjucks (.njk)
- CSS: 순수 CSS (CSS Custom Properties)
- 빌드 출력: `_site/` (순수 HTML)
- Node.js 20+ 필요

## 코딩 규칙
- JavaScript/CSS 들여쓰기: 2 spaces
- Nunjucks 템플릿 들여쓰기: 2 spaces
- 코드 주석: 한국어
- 한국어로 답변

## 다국어
- 루트(`/`): 한국어 (기본)
- `/en/`: 영어
- UI 문자열: `src/_data/i18n.json`에서 관리
- 페이지 front matter에 `lang: ko` 또는 `lang: en` 지정

## apps.json 플래그

| 필드 | 타입 | 의미 |
|---|---|---|
| `category` | string | weather-road / realestate / daily-tool / learning |
| `koreaOnly` | boolean | 데이터·시장이 한국 한정인지 (메타데이터, 노출과 무관) |
| `showInEnglish` | boolean | 영어 홈 노출 여부. 미지정 시 `!koreaOnly` (즉 `koreaOnly:true`면 기본 숨김, 명시로 강제 노출 가능). 필터: `.eleventy.js`의 `inEnglishHome` |
| `showInKorean` | boolean | 한국 홈 노출 여부. 미지정 시 노출. 영문 전용 앱(한국어 페이지 없음)만 `false`. 필터: `.eleventy.js`의 `inKoreanHome` |
| `featured` | boolean | 한국 홈 featured 섹션 노출 |
| `featuredEn` | boolean | 영어 홈 featured 섹션 노출 (featured와 독립) |
| `hidden` | boolean | 홈페이지 전체 미노출 (카테고리·featured 모두 제외) |

## URL 구조

각 노출 앱마다 `/{slug}/` 한국어 페이지가 있고, 영어 홈에 노출되는 12개는 `/en/{slug}/`도 있음. weatherus 는 영문 전용이라 `/en/weatherus/` 만 있다. AgeMap만 도움말(`/agemap/help/...`) 7페이지 추가.

```
/                              → 한국어 홈
/en/                           → 영어 홈

# 노출 앱별 페이지 (slug = apps.json의 slug)
/{slug}/                       → 한국어 소개 (22개, weatherus 제외)
/en/{slug}/                    → 영어 소개 (12개, 영어 홈 노출 앱만)

# AgeMap 도움말 (한·영 동일 구조)
/agemap/help/                  → 도움말 목차
/agemap/help/agemap-view/      → 나이맵 사용법
/agemap/help/groups/           → 그룹 관리
/agemap/help/family-tree/      → 가계도
/agemap/help/birthday-alarm/   → 생일 알림
/agemap/help/moments/          → 기념일 기록
/agemap/help/backup/           → 백업/복원

# 기타
/about/, /en/about/            → 제작자 소개 (푸터 "소개", 2026-12-25)
/privacy/, /en/privacy/        → 개인정보처리방침
/404.html                      → 404
/sitemap.xml                   → 사이트맵
```

### 랜딩 페이지 깊이
- **풀랜딩**(히어로 + 숫자 띠 + 기능 행 3~5 + 접힌 전체 기능 + 신뢰 + CTA): imjang, trail(화면 속 길은 가상 데이터 — 실제 길은 쓰지 말 것), satpic, camlocation, myweather, agemap, snapatlas, universedaily, acqtax, officetradechart, weathertw, weatherus, propertytax, realestatecal, transtax, seoullife, busanlife, junsewolse, englishnumber, mysalary, gifttax, iconmixer, trendvideo(2026-12-18 `알고리즘 탈출` 로 개명·채널 탭 반영 — 스크린샷은 목업 데이터 촬영본이라 실을 수 있다. 실제 유튜브 썸네일은 넣지 말 것)
- **글 전용**(스크린샷 없음 — plain 히어로 + 3단 카드): apttradechart, aptrentchart(hidden)
- **stub**(plain 히어로 + CTA): myweathertw, finedustmap, weatherno(hidden). 원고가 생기면 풀랜딩으로.

## 디렉토리 구조
```
homepage/
├── .eleventy.js                 # 11ty 설정 + 필터: inEnglishHome/inKoreanHome · bySlug · visibleIn · inCategory
├── public/                      # 빌드 없이 그대로 복사 (_headers, _redirects, app-ads.txt, robots.txt)
├── docs/REDESIGN_V2_SPEC.md     # v2 설계 정본
├── src/
│   ├── _includes/
│   │   ├── layouts/v2.njk       # 모든 페이지의 뼈대 (pageCss·pageJs·bodyClass 지원)
│   │   ├── layouts/v2-doc.njk   # 문서형 — 왼쪽 목차 + 본문 (AgeMap 도움말)
│   │   └── v2/
│   │       ├── header.njk, footer.njk   # 문자열은 i18n.json (nav.* / footer.*)
│   │       ├── home.njk                 # 홈 본문 ko/en 공용 (페이지는 copy 문구만 set)
│   │       └── macros.njk               # 앱 페이지 매크로 + tile·appItem·icon·badges·case
│   ├── _data/
│   │   ├── site.json, i18n.json (ko·en·es·cs)
│   │   ├── apps.json            # 앱 목록 — 홈 대표 타일은 tile 필드(tint·shot·w·h)
│   │   └── agemapHelp.json      # 도움말 목차 (ko/en)
│   ├── assets/
│   │   ├── css/v2.css           # 디자인 시스템 전체 (+ trend.css 는 /trend/ 전용)
│   │   ├── images/badges/       # 스토어 공식 배지
│   │   └── images/{slug}/       # 아이콘(PNG 512) · 스크린샷(WebP 720폭)
│   ├── index.njk, en/index.njk  # 홈
│   ├── {slug}/index.njk, en/{slug}/index.njk   # 앱 소개
│   ├── agemap/help/, en/agemap/help/           # 도움말 7×2 (v2-doc)
│   ├── privacy/, en/ es/ cs/privacy/           # 개인정보처리방침 4판 (.prose)
│   ├── trend/                   # 동작하는 웹앱 (trend.css/js)
│   └── 404.njk, sitemap.njk
```

## 레이아웃 계층
- `v2.njk` → 모든 페이지의 HTML 뼈대 (헤더·푸터 include)
  - `v2-doc.njk` → 문서형 (v2 상속, 왼쪽 목차)
- 앱 페이지는 레이아웃이 아니라 **매크로**(`v2/macros.njk`)로 구성한다

## CSS 전략
- `v2.css` 한 파일. 토큰은 `:root` 한 곳, 모바일 퍼스트, 브레이크포인트 640 / 900 / 1100
- 폰트: Pretendard Variable (jsdelivr CDN, 동적 서브셋)
- 클래스 카탈로그는 구현서 §3. 스크린샷은 베젤이 박혀 있어 CSS 프레임 없이 `drop-shadow` 만
- CSS 를 고치면 `v2.njk` 의 `?v=` 를 올린다 (캐시 1시간, immutable 금지)
- 프레임워크 없음, JS 없음 (/trend/ 와 웹 계산기만 예외)

## Cloudflare Pages 배포 설정
- Build command: `npx @11ty/eleventy`
- Output directory: `_site`
- 환경변수: `NODE_VERSION=20`
- GitHub 리포: `boolint-kim/boolint-homepage`

### 캐시 주의사항
- `public/_headers`에서 `/assets/*` 캐시 정책 관리
- 고정 파일명(예: `components.css`)에 `immutable` 캐시 절대 사용 금지 → CSS/JS 변경이 반영되지 않음
- `immutable`은 파일명에 해시가 포함된 경우(예: `app.a3f2b1.css`)에만 사용
- 현재 설정: `max-age=3600` (1시간)
- ⚠️ **배포 직후 새 `?v=` 주소를 부르면 옛 파일이 그 주소로 1시간 캐시될 수 있다**(2026-12-22 실제로 겪음 — 엣지마다 전파 시점이 달라 HTML 은 새것, CSS 는 옛것). 배포 확인은 `?p=<무작위>` 로 먼저 보고, 연속으로 새 파일이 나온 뒤 `?v=` 를 본다. 이미 걸렸으면 `?v=` 를 한 번 더 올린다
- ⚠️ **Cloudflare 이메일 난독화가 켜져 있다** — 라이브 HTML 에서 `mailto:`·이메일 주소가 `/cdn-cgi/l/email-protection#…` 로 바뀌어 나간다(브라우저에선 정상). curl 로 배포 확인할 때 이메일 문자열로 grep 하면 0 이 나오니 **주변 텍스트(예 '문의: ')로 확인**할 것(2026-11-05 푸터 문의 링크 추가 때 10분을 허비함). pages.dev 미리보기 URL 은 난독화가 없다

## 도메인 현황

| 도메인 | 상태 | 설명 |
|--------|------|------|
| boolint.com | ✅ Cloudflare Pages | 홈페이지 (메인) |
| www.boolint.com | ✅ Cloudflare Pages | → boolint.com 301 리다이렉트 |
| campx.boolint.com | ✅ Cloudflare 프록시 | CCTV 프록시 (core, PM2 `cctv_server` — 2026-11 az2 에서 이전) |
| agemap-api.boolint-kim.workers.dev | ✅ Cloudflare Workers + KV | AgeMap API |
| apps.boolint.com | ⚠️ 폐기 예정, 아직 살아 있음 | Google Sites(CNAME `ghs.googlehosted.com`). app-ads.txt 는 **없다**(404 — Google Sites 는 txt 를 못 올린다). AdMob 은 Android=boolint.com, iOS=boolint9.blogspot.com 에서 읽는다(둘 다 200, 2026-12-17 확인) |

- ⚠️ Search Console 은 **도메인 속성**(`sc-domain:boolint.com`)이라 서브도메인 오류도 "boolint.com 사이트" 메일로 온다. 2026-12-14 5xx 메일의 정체는 `http://wno.boolint.com:8080/docs/config/`(az2 시절 노출된 Tomcat 문서 — core 는 8080 을 127.0.0.1 에만 열어 Cloudflare 522). 홈페이지 문제 아님, 조치 불필요

## 검색엔진 등록 (2026-12-17 확인)
| 엔진 | 상태 |
|---|---|
| Google Search Console | 도메인 속성 `sc-domain:boolint.com`(서브도메인 포함). 28일 클릭 15(08-19) → 100(12-08), 11월 85클릭·2.88K 노출 — 클릭의 2/3 가 `/en/camlocation/`("korea cctv" 영어 검색) |
| Bing Webmaster | 등록됨(boolint.com·boolint.tistory.com·apps.boolint.com). 3개월 5클릭·330노출. 지적: 메타 설명·제목이 짧음, IndexNow 미설정 |
| 네이버 서치어드바이저 | **2026-12-17 등록** — 소유확인은 홈 `<head>` 메타 태그(`v2.njk`, `page.url == '/'` 일 때만). ⚠️ 파일 방식은 Pages 가 `.html` → 308 리다이렉트해서 쓰지 않는다. 사이트맵 `sitemap.xml` 제출 |

## 검증
- 로컬: `npm run dev` → localhost:8080
- ★ **커밋 전에 `npm run build`** — 글자가 바뀐 페이지의 날짜를 `src/_data/lastmod.json` 에 올린다(sitemap `lastmod`·JSON-LD `dateModified`). 이 파일을 같이 커밋한다. Cloudflare 는 `npx @11ty/eleventy` 만 돌려 날짜를 만들지 않는다
- 빌드: `npm run build` → `_site/` 확인 (73개 파일). ⚠️ `_site/` 는 지운 파일이 남으므로 링크 검사는 `--output=<새 폴더>` 로 깨끗하게 빌드해서 할 것
- 배포: git push → Cloudflare Pages 자동 배포

## 남은 작업
- apps.boolint.com DNS CNAME 삭제 + Google Sites 삭제 — ⛔ **WeatherNo iOS 다음 버전 제출 뒤에**. 라이브 버전의 지원 URL(en-US·no)이 아직 `apps.boolint.com` 이다(`~/XcodeProjects/WeatherNo/CLAUDE.md` 맨 위). 앱 소스 참조는 0건(2026-12-17 grep)
- (NCP nginx 의 boolint.com 블록 제거는 2026-11-30 NCP 서버 해지로 소멸)

## Git
- git push 허용

## 완료된 작업
- ✅ 2026-12-25 제작자 소개 `/about/`·`/en/about/` — 앱 이름은 나열하지 않고 홈의 분야만 적는다(앱이 늘거나 개명돼도 안 고치게). 티스토리 `boolint.tistory.com/page/about`·유튜브 Boolint Apps 소개와 내용이 맞는다. 아이콘 메이커에 App Store 링크 추가
- ✅ 2026-12-24 **AI·검색엔진용 정보** — JSON-LD(`tools/jsonld.js` 가 주소와 apps.json 으로 자동 생성: 홈 Organization·앱 SoftwareApplication·계산기 WebApplication), sitemap `lastmod`(`tools/lastmod.js`), 계산기 4종 제목 아래 기준일(`calc-hero__asof` — **세율·요율을 다시 확인하면 이 날짜도 고친다**). 학습용 AI 크롤러 허용(Cloudflare 보안 설정 ▸ AI Crawler 정책 `ai_training=disabled`, **서브도메인까지 zone 공통**). ⚠️ **Bot Preference Sync 는 켜지 말 것** — Agent 정책이 `only_on_ad_pages` 라 켜면 robots.txt 에 ChatGPT-User·Claude-User 전면 Disallow 가 붙는다(실제로 겪음). 꺼 두면 `public/robots.txt` 가 그대로 나간다. 새 앱은 apps.json 만 채우면 JSON-LD 가 따라온다
- ✅ 2026-12-23 **웹 계산기 4호** `/junsewolse/calculator/`(전세 ↔ 월세, 월세 인상·상가 수익률은 앱으로) + **모음 페이지 `/calculator/`**(상황별 — 살 때·팔 때·가족·전월세. 푸터 "부동산 계산기" 와 각 계산기의 "계산기 전체 보기" 로 들어온다). 계산기를 더하면 calculators.json 과 모음 페이지를 같이 고친다. 양도세는 지금 앱 소개로 보낸다. ⚠️ **기준금리가 바뀌면** 화면은 app-data `rates.json` 으로 저절로 바뀌지만, 전월세 페이지 HTML 의 검색엔진용 사본(`data-f`, 표 `t-wolse`·제목의 5.25%)은 손으로 고친다
- ✅ 2026-12-23 취득세 계산기 안내 두 곳 수정: 일시적 2주택은 두 집 모두 조정대상지역이면 2년(지방세법 시행령 제28조의5, 2026-09-30 개정), 저가주택 중과 제외는 수도권 밖 2억 원 이하(제28조의2 1호). 저가주택은 이어서 화면에 "공시가격이 낮은 집" 칸을 넣었다(`#low=1`, 같은 날 배포)
- ✅ 2026-12-23 **웹 계산기 3호** `/gifttax/calculator/`(증여세 + 부동산 증여 취득세 — 부담부증여·농지는 앱으로 안내). 취득세 계산기에서 증여를 고르면 "증여세도 계산하기" 로 이어진다. 10년 안에 받은 금액의 "그때 세금" 은 묻지 않고 그 금액만으로 추정한다(앱의 수증자 비교와 같은 방식). 다음은 전월세와 모음 페이지 `/calculator/`
- ✅ 2026-12-23 **웹 계산기 2호** `/acqtax/calculator/`(취득세 — 농지·법인 중과 제외는 앱으로 안내) + **계산기 묶음**: 제목 위 공통 탭(`_includes/v2/calc-tabs.njk`, 목록은 `_data/calculators.json` — 실제로 열리는 것만), 결과 아래 "다음 계산" 링크가 입력한 금액을 `#` 뒤로 넘긴다. 화면 공용 함수는 `assets/js/calc-ui.js`. **새 계산기**: ① calculators.json 에 줄 추가 ② `acqtax/calculator/index.njk`·`calc-acqtax.js` 를 본보기로 ③ 관련 계산기에 `link('<key>', {...})` + `calc__next`. 다음은 증여세·전월세와 모음 페이지 `/calculator/`(상황별 안내), 양도세는 2027-02 이후
- ✅ 2026-12-22 **웹 계산기 1호** `/realestatecal/calculator/`(중개보수) — 앱 소개 옆의 동작하는 계산기. 화면 `assets/js/calc-brokerage.js`·공용 스타일 `assets/css/calc.css`(다음 세목도 이걸 쓴다), **계산은 `https://calc.boolint.com/brokerage.js`**(정본 `~/server/calc-kr`, 앱과 패리티 — 요율은 거기서 고친다). 요율표 HTML 숫자는 검색엔진용 사본이고 화면에선 엔진 값으로 덮어쓴다 → 요율이 바뀌면 HTML 도 같이. 결과 링크의 값은 `#` 뒤(서버로 안 감). Play 링크에 `utm_medium=webcalc` — Play Console 획득 보고서로 효과를 본다. Google 색인 요청 2026-12-22 완료, 네이버 수집 요청은 사용자가 직접(Claude 브라우저 도구는 서치어드바이저 접근 불가)
- ✅ 2026-12-18 새 앱 페이지 둘 — `/imjang/`(임장비서, 부동산·세금) · `/trail/`(숨은 길 지도, 일상 도구), trendvideo 를 `알고리즘 탈출` 로 개명·채널 탭 풀랜딩(화면은 목업 데이터 그대로 두기로 사용자 결정, 카드 갤러리 안 만듦), 홈 작은 타일 폰 이미지를 설명 바로 아래 흐름 배치로(`v2.css?v=20261218a`)
- ✅ 2026-12-17 검색 유입 정비 — 네이버 서치어드바이저 등록(홈 메타 태그)·사이트맵 제출, 기본 설명만 나가던 22쪽(홈 한·영 제목 포함) meta description, **camlocation 한·영 전면 갱신**(실시간 HLS·적설·노면·돌발·FAQ, 스크린샷 `screenshots/{ko,en}/` = 스토어 원본에서 광고 띠 자름), 두 쪽 Google 색인 요청. ⏭ **1월 초 Search Console 월간 보고서로 효과 확인** → 오르면 SatPic·MyWeather 영어 페이지에 같은 방식(클릭의 2/3 가 `/en/camlocation/` 이었다)
- ✅ 2026-10-15 v2 전면 재설계 (redesign 브랜치) — 홈·모든 앱 소개·도움말·privacy·404·/trend/ 가 v2, 옛 레이아웃·CSS 삭제. 정본 `docs/REDESIGN_V2_SPEC.md`
- ✅ 2026-10-01 체코어 개인정보처리방침 추가 — `/cs/privacy/`. es 와 같은 구조(한 페이지뿐인 로케일, 홈 링크는 영어 홈,
  `i18n.json` 의 `cs` 는 7개 키만). WeatherCz(Radar srážek, 2026-12-21 폐기 — 페이지는 다른 언어판과 같은 방침이라 유지) 출처 시트가 직접 링크하던 곳. 번역은 Claude — 원어민 검토 전.
  ⚠️ 이제 **ko·en·es·cs 네 판**이 같은 방침이다. **한 판만 고치지 말 것**
- ✅ 2026-09-12 스페인어 개인정보처리방침 추가 — `/es/privacy/` 한 페이지뿐인 로케일.
  WeatherEs(El tiempo Radar) 앱이 법적 고지에서 직접 링크로 들어오는 자리다.
  스페인어 홈은 없어서 `header.njk` 의 prefix 가 es 를 **영어 홈**으로 보내고,
  `i18n.json` 의 `es` 는 템플릿이 실제로 쓰는 **7개 키만** 있다
  (스페인어 페이지를 더 만들면 키를 채울 것 — 없는 키는 조용히 빈 문자열로 렌더된다).
  ⚠️ ko·en·es 세 판은 같은 방침이다. **한 판만 고치지 말 것**
- ✅ 개인정보처리방침 페이지 추가 (한글/영문 각 1페이지)
- ✅ 2026-09-01 WeatherUs(Weather Radar USA) 영문 전용 랜딩 추가 — `/en/weatherus/`, 영어 홈 카테고리+featuredEn 노출, `showInKorean` 플래그 신설
- ✅ 2026-05-21 홈 재구조: 8개 → 21개 앱 노출, 4개 카테고리(weather-road / realestate / daily-tool / learning), featured/featuredEn boolean 분리, showInEnglish 기본값 규칙 (RESTRUCTURE_SPEC.md 참조)
