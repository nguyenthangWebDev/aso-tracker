#!/usr/bin/env python3
"""Generates the static Vào Làn tester-call landing page (/<lang>/ for vi, en, ja, ko, hi; "/" is redirected by worker.js from Accept-Language). Run: python3 landing/build.py"""
import html, os, shutil

GROUP = "https://groups.google.com/g/vaolan-testers"
TEST = "https://play.google.com/apps/testing/vn.vaolan.app"
SITE = "https://appranktracker.com"
OUT = os.path.join(os.path.dirname(__file__), "public")

T = {
 "vi": dict(name="Tiếng Việt", title="Vào Làn – Nhờ bạn dùng thử app ôn thi bằng lái", desc="Vào Làn là app ôn thi bằng lái có đủ 600 câu lý thuyết và thi thử. Nhờ bạn dùng thử trên Android trong 14 ngày để app lên Google Play.",
  h1="Mọi người ơi, cho mình nhờ chút với ạ 🙏",
  p1="Mình tự làm một app ôn thi bằng lái tên là <b>Vào Làn</b>, có đủ 600 câu lý thuyết và thi thử. Muốn đưa lên Google Play thì Google bắt phải có ít nhất <b>12 người dùng thử trong 14 ngày</b>, mà mình thì chưa đủ người.",
  p2="Ai đang dùng điện thoại <b>Android</b> giúp mình với nhé, chỉ mất vài phút thôi.",
  s1="Bước 1: Tham gia nhóm", s1n="Phải vào nhóm trước thì mới cài được ạ.", s1t="Mở link này, đăng nhập Gmail rồi bấm nút “Tham gia nhóm”:", s1b="Mở nhóm Google",
  s2="Bước 2: Cài app", s2n="", s2t="Mở link này, bấm “Become a tester”, rồi bấm “download it on Google Play”:", s2b="Trở thành người dùng thử",
  tips="Lưu ý nhỏ", tip1="Mọi người dùng <b>cùng một Gmail</b> cho cả hai bước giúp mình nhé.", tip2="Link nhóm không vào được thì thử tắt Wi-Fi, bật 4G.", tip3="Nếu báo chưa tìm thấy app thì đợi một lúc rồi mở lại ạ.",
  after="Cài xong mọi người giữ app giúp mình đủ <b>14 ngày</b>, rảnh thì mở ra làm vài câu. Thấy lỗi hay chỗ nào khó dùng cứ nhắn mình, góp ý thẳng càng tốt ạ.",
  thanks="Mình cảm ơn mọi người nhiều lắm! ❤️", foot="Vào Làn – ôn thi bằng lái"),
 "en": dict(name="English", title="Vào Làn – Help test a driving-licence exam app", desc="Vào Làn is a Vietnamese driving-licence exam prep app with all 600 theory questions and mock tests. Please test it on Android for 14 days so it can launch on Google Play.",
  h1="Could you help me out? 🙏",
  p1="I built a driving-licence exam prep app called <b>Vào Làn</b> (Vietnamese driving theory test), with all 600 theory questions and mock exams. To publish on Google Play, Google requires <b>at least 12 testers for 14 days</b>, and I don’t have enough people yet.",
  p2="If you have an <b>Android</b> phone, would you help me? It only takes a few minutes.",
  s1="Step 1: Join the group", s1n="You must join the group first, otherwise you can’t install the app.", s1t="Open this link, sign in with Gmail and tap “Join group”:", s1b="Open the Google Group",
  s2="Step 2: Install the app", s2n="", s2t="Open this link, tap “Become a tester”, then tap “download it on Google Play”:", s2b="Become a tester",
  tips="Good to know", tip1="Please use the <b>same Gmail account</b> for both steps.", tip2="If the group link won’t open, try turning off Wi-Fi and using mobile data.", tip3="If it says the app can’t be found, wait a little while and try again.",
  after="After installing, please keep the app for the full <b>14 days</b> and open it to try a few questions when you have a minute. If you hit a bug or find something hard to use, message me — blunt feedback is the most helpful.",
  thanks="Thank you so much! ❤️", foot="Vào Làn – driving-licence exam prep"),
 "ja": dict(name="日本語", title="Vào Làn – 運転免許試験アプリのテスターをお願いします", desc="Vào Làn は学科試験600問と模擬試験を収録した運転免許試験対策アプリです。Google Play で公開するため、Android で14日間お試しいただけませんか。",
  h1="少しだけ、お願いがあります 🙏",
  p1="運転免許の試験対策アプリ「<b>Vào Làn</b>」を自分で作りました（ベトナムの運転免許・学科試験向け）。学科600問と模擬試験がすべて入っています。Google Play で公開するには、Google の規定で<b>14日間、12人以上のテスター</b>が必要ですが、まだ人数が足りません。",
  p2="<b>Android</b> のスマートフォンをお使いの方、ご協力いただけませんか？数分で終わります。",
  s1="ステップ1：グループに参加", s1n="先にグループへ参加しないと、アプリをインストールできません。", s1t="このリンクを開き、Gmail でログインして「グループに参加」を押してください：", s1b="Google グループを開く",
  s2="ステップ2：アプリをインストール", s2n="", s2t="このリンクを開き、「Become a tester」を押してから「download it on Google Play」を押してください：", s2b="テスターになる",
  tips="ご注意", tip1="2つのステップで<b>同じ Gmail アカウント</b>を使ってください。", tip2="グループのリンクが開けないときは、Wi-Fi をオフにしてモバイルデータでお試しください。", tip3="「アプリが見つかりません」と表示されたら、しばらく待ってからもう一度開いてください。",
  after="インストール後は、<b>14日間</b>アプリを削除せずに残していただき、お時間のあるときに数問解いてみてください。不具合や使いにくい点があれば、遠慮なく率直にご連絡いただけると助かります。",
  thanks="本当にありがとうございます！❤️", foot="Vào Làn – 運転免許試験対策"),
 "ko": dict(name="한국어", title="Vào Làn – 운전면허 시험 앱 테스터를 모집합니다", desc="Vào Làn은 학과 시험 600문제와 모의고사를 담은 운전면허 시험 준비 앱입니다. Google Play 출시를 위해 Android에서 14일간 테스트해 주세요.",
  h1="잠깐만 도와주실 수 있을까요? 🙏",
  p1="운전면허 시험 준비 앱 “<b>Vào Làn</b>”을 직접 만들었습니다(베트남 운전면허 학과 시험용). 학과 600문제와 모의고사가 모두 들어 있어요. Google Play에 출시하려면 Google 규정상 <b>14일 동안 12명 이상의 테스터</b>가 필요한데, 아직 사람이 부족합니다.",
  p2="<b>Android</b> 휴대폰을 쓰고 계신다면 도와주세요. 몇 분이면 됩니다.",
  s1="1단계: 그룹 가입", s1n="그룹에 먼저 가입해야 앱을 설치할 수 있습니다.", s1t="아래 링크를 열고 Gmail로 로그인한 다음 “그룹 가입”을 눌러 주세요:", s1b="Google 그룹 열기",
  s2="2단계: 앱 설치", s2n="", s2t="아래 링크를 열고 “Become a tester”를 누른 다음 “download it on Google Play”를 눌러 주세요:", s2b="테스터 되기",
  tips="참고하세요", tip1="두 단계 모두 <b>같은 Gmail 계정</b>을 사용해 주세요.", tip2="그룹 링크가 열리지 않으면 Wi-Fi를 끄고 모바일 데이터로 시도해 보세요.", tip3="앱을 찾을 수 없다고 나오면 잠시 기다렸다가 다시 열어 주세요.",
  after="설치 후 <b>14일 동안</b> 앱을 삭제하지 말고 유지해 주시고, 시간 날 때 몇 문제만 풀어 봐 주세요. 오류나 사용하기 불편한 부분이 있으면 솔직하게 알려 주시면 큰 도움이 됩니다.",
  thanks="정말 감사합니다! ❤️", foot="Vào Làn – 운전면허 시험 준비"),
 "hi": dict(name="हिन्दी", title="Vào Làn – ड्राइविंग लाइसेंस परीक्षा ऐप के लिए टेस्टर चाहिए", desc="Vào Làn ड्राइविंग लाइसेंस परीक्षा की तैयारी का ऐप है, जिसमें सभी 600 सिद्धांत प्रश्न और मॉक टेस्ट हैं। Google Play पर लाने के लिए कृपया Android पर 14 दिन इसे आज़माएँ।",
  h1="क्या आप मेरी थोड़ी मदद कर सकते हैं? 🙏",
  p1="मैंने ड्राइविंग लाइसेंस परीक्षा की तैयारी का एक ऐप “<b>Vào Làn</b>” खुद बनाया है (वियतनाम की ड्राइविंग थ्योरी परीक्षा के लिए), जिसमें सभी 600 सिद्धांत प्रश्न और मॉक टेस्ट हैं। Google Play पर प्रकाशित करने के लिए Google की शर्त है कि <b>14 दिन तक कम से कम 12 टेस्टर</b> ऐप इस्तेमाल करें, और मेरे पास अभी इतने लोग नहीं हैं।",
  p2="अगर आपके पास <b>Android</b> फ़ोन है, तो कृपया मेरी मदद करें। इसमें बस कुछ मिनट लगते हैं।",
  s1="चरण 1: ग्रुप से जुड़ें", s1n="पहले ग्रुप से जुड़ना ज़रूरी है, तभी ऐप इंस्टॉल हो पाएगा।", s1t="यह लिंक खोलें, Gmail से लॉग इन करें और “Join group” बटन दबाएँ:", s1b="Google ग्रुप खोलें",
  s2="चरण 2: ऐप इंस्टॉल करें", s2n="", s2t="यह लिंक खोलें, “Become a tester” दबाएँ, फिर “download it on Google Play” दबाएँ:", s2b="टेस्टर बनें",
  tips="ध्यान दें", tip1="दोनों चरणों में <b>एक ही Gmail खाता</b> इस्तेमाल करें।", tip2="अगर ग्रुप का लिंक न खुले, तो Wi-Fi बंद करके मोबाइल डेटा से कोशिश करें।", tip3="अगर “ऐप नहीं मिला” दिखे, तो थोड़ी देर रुककर दोबारा खोलें।",
  after="इंस्टॉल करने के बाद कृपया ऐप को पूरे <b>14 दिन</b> तक रखें और समय मिलने पर कुछ प्रश्न हल करके देखें। कोई गड़बड़ी या इस्तेमाल में मुश्किल लगे तो मुझे सीधे बताएँ — साफ़-साफ़ सुझाव सबसे ज़्यादा काम आते हैं।",
  thanks="आप सभी का बहुत-बहुत धन्यवाद! ❤️", foot="Vào Làn – ड्राइविंग लाइसेंस परीक्षा की तैयारी"),
}
ORDER = ["vi", "en", "ja", "ko", "hi"]
HREF = lambda l: f"/{l}/"

CSS = """
:root{--p:#2563eb;--pl:#60a5fa;--bg:#f5f8ff;--card:#fff;--ink:#0f172a;--muted:#475569;--line:#dbe4f5;color-scheme:light dark}
@media(prefers-color-scheme:dark){:root{--bg:#0b1220;--card:#121c31;--ink:#e8eefc;--muted:#a3b2cf;--line:#223250}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.7 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans","Noto Sans JP","Noto Sans KR","Noto Sans Devanagari","Hiragino Sans","Apple SD Gothic Neo","Nirmala UI",sans-serif}
.wrap{max-width:720px;margin:0 auto;padding:20px 20px 56px}
nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0 28px}
nav a{padding:7px 14px;border:1px solid var(--line);border-radius:999px;color:var(--muted);text-decoration:none;font-size:15px;background:var(--card)}
nav a[aria-current]{background:var(--p);border-color:var(--p);color:#fff;font-weight:700}
.banner{display:block;width:100%;height:auto;border-radius:20px;margin:0 0 22px;box-shadow:0 10px 30px rgba(0,0,0,.25)}
.brand{display:flex;align-items:center;justify-content:center;gap:10px;font-weight:850;font-size:20px;letter-spacing:.01em;color:var(--p)}
.brand img{border-radius:9px}
h1{font-size:clamp(28px,6vw,40px);line-height:1.2;margin:10px 0 18px;text-align:center}
p{margin:0 0 14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:22px;margin:18px 0;box-shadow:0 6px 24px rgba(37,99,235,.08)}
.card h2{margin:0 0 4px;font-size:21px}
.note{color:var(--muted);font-size:15px;margin:0 0 10px}
.btn{display:block;text-align:center;background:linear-gradient(135deg,var(--pl),var(--p));color:#fff!important;text-decoration:none;font-weight:750;padding:15px 20px;border-radius:14px;margin-top:12px;font-size:18px}
.url{display:block;margin-top:10px;font-size:13.5px;color:var(--muted);word-break:break-all;text-align:center}
ul{margin:8px 0 0;padding-left:22px}li{margin:6px 0}
.thanks{text-align:center;font-size:21px;font-weight:750;margin-top:26px}
footer{text-align:center;color:var(--muted);font-size:14px;margin-top:34px}
"""

def page(l):
    t = T[l]
    nav = "".join(f'<a href="{HREF(x)}" hreflang="{x}" lang="{x}"{" aria-current=\"page\"" if x == l else ""}>{T[x]["name"]}</a>' for x in ORDER)
    alt = "".join(f'<link rel="alternate" hreflang="{x}" href="{SITE}{HREF(x)}">' for x in ORDER) + f'<link rel="alternate" hreflang="x-default" href="{SITE}/">'
    n1 = f'<p class="note">{t["s1n"]}</p>' if t["s1n"] else ""
    e = html.escape
    return f"""<!DOCTYPE html>
<html lang="{l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(t['title'])}</title><meta name="description" content="{e(t['desc'])}">
<link rel="canonical" href="{SITE}{HREF(l)}">{alt}
<meta property="og:title" content="{e(t['title'])}"><meta property="og:description" content="{e(t['desc'])}"><meta property="og:type" content="website"><meta property="og:url" content="{SITE}{HREF(l)}">
<meta property="og:image" content="{SITE}/banner.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{SITE}/banner.jpg">
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png"><link rel="icon" type="image/png" sizes="512x512" href="/icon-512.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#16302a"><style>{CSS}</style></head>
<body><main class="wrap">
<nav aria-label="Language">{nav}</nav>
<img class="banner" src="/banner.jpg" width="1200" height="630" alt="Vào Làn" fetchpriority="high">
<div class="brand"><img src="/icon-512.png" width="36" height="36" alt="">Vào Làn</div>
<h1>{t['h1']}</h1>
<p>{t['p1']}</p><p>{t['p2']}</p>
<section class="card"><h2>{t['s1']}</h2>{n1}<p>{t['s1t']}</p><a class="btn" href="{GROUP}" rel="noopener">{t['s1b']}</a><span class="url">{GROUP}</span></section>
<section class="card"><h2>{t['s2']}</h2><p>{t['s2t']}</p><a class="btn" href="{TEST}" rel="noopener">{t['s2b']}</a><span class="url">{TEST}</span></section>
<section class="card"><h2>{t['tips']}</h2><ul><li>{t['tip1']}</li><li>{t['tip2']}</li><li>{t['tip3']}</li></ul></section>
<p>{t['after']}</p>
<p class="thanks">{t['thanks']}</p>
<footer>© 2026 · {t['foot']}</footer>
</main></body></html>
"""

if os.path.isdir(OUT): shutil.rmtree(OUT)
for l in ORDER:
    d = os.path.join(OUT, l)
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(page(l))
for f in os.listdir(os.path.join(os.path.dirname(__file__), "assets")):
    shutil.copy(os.path.join(os.path.dirname(__file__), "assets", f), OUT)
open(os.path.join(OUT, "404.html"), "w", encoding="utf-8").write('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Not found</title><meta name="robots" content="noindex"></head><body style="font:18px system-ui;text-align:center;padding:15vh 20px"><h1>Page not found</h1><p><a href="/">Vào Làn</a></p></body></html>')
open(os.path.join(OUT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
urls = "".join(f"<url><loc>{SITE}{HREF(l)}</loc></url>" for l in ORDER)
open(os.path.join(OUT, "sitemap.xml"), "w").write(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>')
print("built", ORDER)
