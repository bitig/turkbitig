#!/usr/bin/env python3
"""
Static generator for /isimler/ pages, index lists, and sitemap entries.

Usage:
    python3 _tools/build_isimler.py            # Regenerate all /isimler/*.html + lists + sitemap.xml
    python3 _tools/build_isimler.py --clean    # Also delete stale .html files removed from isimler.json

To add a new name:
    1. Append an entry anywhere in _tools/isimler.json:
       {
         "url": "alparslan.html",
         "name": "ALPARSLAN",
         "gokturk": "𐰀𐰞𐰯𐰀𐰺𐰽𐰞𐰀𐰣",
         "lists": ["erkek"]
       }
       (Use ["erkek"], ["kiz"], or ["erkek", "kiz"] for unisex names.
        Optional fields: "title", "h1", "intro_name", "note".)
    2. Run: python3 _tools/build_isimler.py
       Turkish alphabetical sorting, prev/next links, erkek.html, index.html,
       kiz.html, and sitemap.xml are all updated automatically.
"""

from __future__ import annotations

import argparse
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOOLS_DIR = ROOT / "_tools"
DATA_FILE = TOOLS_DIR / "isimler.json"
ISIMLER_DIR = ROOT / "isimler"
SITEMAP_FILE = ROOT / "sitemap.xml"

TR_ALPHABET = "0123456789abcçdefgğhıijklmnoöpqrsştuüvwxyz"
TR_ORDER = {ch: idx for idx, ch in enumerate(TR_ALPHABET)}
VALID_LISTS = {"erkek", "kiz"}

GA_SNIPPET = """<!-- Google tag (gtag.js) -->
<script async="" src="https://www.googletagmanager.com/gtag/js?id=G-XB6M7JR5GW"></script>
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-XB6M7JR5GW');
</script>"""


def tr_lower(text: str) -> str:
    return text.replace("I", "ı").replace("İ", "i").lower()


def tr_upper_first(text: str) -> str:
    if not text:
        return ""
    ch = text[0]
    if ch == "i":
        return "İ"
    if ch == "ı":
        return "I"
    return ch.upper()


def tr_sort_key(text: str) -> tuple[list[int], str]:
    lowered = tr_lower(text)
    return ([TR_ORDER.get(ch, 999) for ch in lowered], lowered)


def load_names() -> list[dict]:
    if not DATA_FILE.exists():
        sys.exit(f"Error: data file not found: {DATA_FILE}")

    data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    if not isinstance(data, list):
        sys.exit("Error: isimler.json must be a JSON array.")

    seen_urls: set[str] = set()
    reserved = {"index.html", "erkek.html", "kiz.html"}
    for idx, item in enumerate(data):
        for field in ("url", "name", "gokturk", "lists"):
            if not item.get(field):
                sys.exit(f"Error: item #{idx} missing required field '{field}': {item}")
        url = item["url"].strip()
        if not re.fullmatch(r"[a-z0-9-]+\.html", url) or url in reserved:
            sys.exit(f"Error: invalid url '{url}' (use lowercase ASCII a-z, 0-9, hyphen ending in .html).")
        if url in seen_urls:
            sys.exit(f"Error: duplicate url '{url}'.")
        seen_urls.add(url)
        item["url"] = url

        lists = item["lists"]
        if not isinstance(lists, list) or not lists or any(x not in VALID_LISTS for x in lists):
            sys.exit(f"Error: invalid lists for '{url}': {lists} (expected 'erkek' and/or 'kiz').")

    return data


def render_name_page(
    item: dict,
    prev_href: str,
    prev_label: str,
    next_href: str,
    next_label: str,
) -> str:
    name = item["name"]
    title = item.get("title") or f"Göktürkçe {name}"
    h1_html = item.get("h1") or f"Göktürkçe {html.escape(name)}"
    intro_name = item.get("intro_name") or name
    gokturk = item["gokturk"]
    note_html = f"\n<p>{item['note']}</p>\n" if item.get("note") else ""

    desc = f"Göktürkçe {name} nasıl yazılır? Göktürk alfabesi ile yazılışı"
    canonical = f"https://www.turkbitig.com/isimler/{item['url']}"
    og_image = "https://www.turkbitig.com/assets/image/apple-touch-icon.png"

    return f"""<!DOCTYPE html>
<html lang="tr">
<head>
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{canonical}">
<meta property="og:site_name" content="Türk Bitig">
<meta property="og:type" content="website">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{og_image}">
<meta name="twitter:card" content="summary">
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="stylesheet" href="/assets/css/style1.css">
<script src="/assets/js/theme.js"></script>
<link rel="icon" href="/assets/image/favicon.ico" type="image/x-icon">
<link rel="apple-touch-icon" href="/assets/image/apple-touch-icon.png">
</head>
<body>

<table class="sitenav"><tr>
<td><a href="/"><img class="logo" title="Türk Bitig" alt="Türk Bitig" src="/assets/image/logo.png"></a></td>
<td class="menu"><a class="menulink" href="/icerik.html">&nbsp;≡&nbsp;</a></td>
</tr></table><!--sitenav end-->

<div class="content">
<main>

<style>#prevnext {{margin-left:0;}}</style>

<div class="path">
<a href="/isimler/erkek.html">Erkek isimleri</a> /
<a href="/isimler/kiz.html">Kız isimleri</a>
</div><!--path end-->

<h1>{h1_html}</h1>

<p>Göktürkçe <b>{html.escape(intro_name)}</b> nasıl yazılır? bu ismin Göktürk alfabesi ile yazılışı.</p>

<div id="isim">{html.escape(gokturk)}</div><!-- isim -->
{note_html}
<div style="font-size:1rem;">Font seç:<br>
<button id="tamga" type="button">Altyazılı</button>
<button id="kultigink" type="button">Kültiğin</button>
<button id="gokturkkalembold" type="button">Kalem</button>
<button id="cizgi" type="button">Fırça</button>
</div>

<hr>

<p><button type="button" onclick="copyElementContent(this)">Kopyala</button> <button id="downloadBtn" type="button">Kaydet / Paylaş</button></p>

<hr>

<div id="prevnext"><a href="{prev_href}">&lt; {html.escape(prev_label)}</a> | <a href="{next_href}">{html.escape(next_label)} &gt;</a></div>

<hr>

<div>Klavyede &#9664; | &#9654; tuşlarını kullan.</div>

<hr>

<p><a style="color:#070;" href="/"><b>Göktürk alfabesi yazıcı</b></a></p>

<script src="/assets/js/isimler1.js"></script>
<script src="/assets/js/prevnext.js"></script>

<div>
<span style="font-family:tbldamga2;">&nbsp;</span>
<span style="font-family:kultigink;">&nbsp;</span>
<span style="font-family:gokturkkalemk;">&nbsp;</span>
<span style="font-family:cizgi;">&nbsp;</span>
</div>

</main>
</div>

<footer>
  <div class="footer"><a href="/icerik.html">içerik</a> | <a href="/iletisim.html">iletişim</a></div>
</footer>

{GA_SNIPPET}

</body>
</html>
"""


def render_list_page(kind: str, items: list[dict]) -> str:
    if kind == "erkek":
        heading = "Erkek İsimleri"
        title = f"Eski Türk Erkek İsimleri ve Göktürkçe Yazılışları ({len(items)} İsim) | Türk Bitig"
        desc = (
            "Türkiye ve Türk dünyasında yaygın olan eski Türk ve Göktürkçe erkek isimleri ve "
            "Göktürk alfabesiyle yazılışı. Erkek bebek için öz Türkçe isimler seçebilirsiniz."
        )
        keywords = (
            "eski türk isimleri erkek, göktürk isimleri erkek, bebek isimleri, bebek ismi, bebek adı, çocuk adı, erkek çocuk adı, oğlan adı, "
            "oğlan ismi, oğlan isimleri, erkek bebek adı, erkek bebek isimleri, erkek isimleri, "
            "türk isimleri, eski türk isimleri, öz türk isimleri, türkçe isimler"
        )
        canonical = "https://www.turkbitig.com/isimler/erkek.html"
        intro = (
            "Türkiye ve Türk dünyasında yaygın kullanılan erkek isimleri ve bunların Göktürk "
            "alfabesi ile (Göktürkçe) yazılışı. Bu geniş listeden erkek çocuklarınıza Türkçe isimler seçebilirsiniz."
        )
        nav_erkek = '<a class="this" href="/isimler/erkek.html">Erkek İsimleri</a>'
        nav_kiz = '<a href="/isimler/kiz.html">Kız İsimleri</a>'
        noun = "erkek"
    else:
        heading = "Kız İsimleri"
        title = f"Eski Türk Kız İsimleri ve Göktürkçe Yazılışları ({len(items)} İsim) | Türk Bitig"
        desc = (
            "Türkiye ve Türk dünyasında yaygın olan eski Türk ve Göktürkçe kız isimleri ve "
            "Göktürk alfabesiyle yazılışı. Kız bebek için öz Türkçe isimler seçebilirsiniz."
        )
        keywords = (
            "eski türk isimleri kız, göktürk kız isimleri, bebek isimleri, bebek ismi, bebek adı, çocuk adı, kız çocuk adı, kız adı, kız ismi, "
            "kız isimleri, kız bebek adı, kız bebek isimleri, türk isimleri, eski türk isimleri, "
            "öz türk isimleri, türkçe isimler"
        )
        canonical = "https://www.turkbitig.com/isimler/kiz.html"
        intro = (
            "Türkiye ve Türk dünyasında yaygın kullanılan kız isimleri ve bunların Göktürk "
            "alfabesi ile (Göktürkçe) yazılışı. Bu geniş listeden kız çocuklarınıza Türkçe isimler seçebilirsiniz."
        )
        nav_erkek = '<a href="/isimler/erkek.html">Erkek İsimleri</a>'
        nav_kiz = '<a class="this" href="/isimler/kiz.html">Kız İsimleri</a>'
        noun = "kız"

    groups: list[tuple[str, list[dict]]] = []
    for item in items:
        letter = tr_upper_first(item["name"])
        if not groups or groups[-1][0] != letter:
            groups.append((letter, [item]))
        else:
            groups[-1][1].append(item)

    sections: list[str] = []
    alpha_links: list[str] = []
    counter = 1
    for idx_g, (letter, group_items) in enumerate(groups):
        anchor = f"harf-{idx_g}"
        alpha_links.append(f'<a href="#{anchor}">{html.escape(letter)}</a>')
        lines = [f'<h3 id="{anchor}">{letter} harfi ile başlayan {noun} isimleri</h3>', "", f'<ol start="{counter}">']
        for item in group_items:
            lines.append(f'<li><a href="/isimler/{item["url"]}">{html.escape(item["name"])}</a></li>')
            counter += 1
        lines.append("</ol>")
        sections.append("\n".join(lines))

    alpha_nav_html = '<div class="alpha-nav" aria-label="Harfe göre atla">\n' + "\n".join(alpha_links) + "\n</div>"
    lists_html = "\n\n".join(sections)

    return f"""<!DOCTYPE html>
<html lang="tr">
<head>
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="keywords" content="{keywords}">
<link rel="canonical" href="{canonical}">
<meta property="og:site_name" content="Türk Bitig">
<meta property="og:type" content="website">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="https://www.turkbitig.com/assets/image/apple-touch-icon.png">
<meta name="twitter:card" content="summary">
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="stylesheet" href="/assets/css/style1.css">
<script src="/assets/js/theme.js"></script>
<link rel="icon" href="/assets/image/favicon.ico" type="image/x-icon">
<link rel="apple-touch-icon" href="/assets/image/apple-touch-icon.png">
</head>
<body>

<table class="sitenav"><tr>
<td><a href="/"><img class="logo" title="Türk Bitig" alt="Türk Bitig" src="/assets/image/logo.png"></a></td>
<td class="menu"><a class="menulink" href="/icerik.html">&nbsp;≡&nbsp;</a></td>
</tr></table><!--sitenav end-->

<div class="content">
<main>

<style>
#prevnext {{margin-left:0;}}
ul, ol {{padding-left:2em;}}
</style>

<div class="path">
<a href="/icerik.html">Baş</a> /
İsimler /
</div><!--path end-->

<div class="nav">
{nav_erkek}
{nav_kiz}
</div><!--nav end-->

<h1>{heading}</h1>

<p>{intro}</p>

{alpha_nav_html}

{lists_html}

<p>Göktürk Alfabesi'nde CFHV harfleri olmadığı için bu harfleri içeren isimleri (sev~ ve han hariç) yazmak mümkün değildir.</p>

<ul>
<li><a href="/">Göktürkçe çeviri yazıcı</a></li>
<li><a href="/gokturk-alfabesi/">Göktürk Alfabesi</a></li>
</ul>

<script src="/assets/js/filter.js"></script>

</main>
</div>

<footer>
  <div class="footer"><a href="/icerik.html">içerik</a> | <a href="/iletisim.html">iletişim</a></div>
</footer>

{GA_SNIPPET}

</body>
</html>
"""


def sync_sitemap(all_items: list[dict]) -> bool:
    if not SITEMAP_FILE.exists():
        return False

    original = SITEMAP_FILE.read_text(encoding="utf-8")
    lines = original.splitlines()

    isimler_urls = [
        "  <url><loc>https://www.turkbitig.com/isimler/erkek.html</loc></url>",
        "  <url><loc>https://www.turkbitig.com/isimler/kiz.html</loc></url>",
    ] + [
        f"  <url><loc>https://www.turkbitig.com/isimler/{item['url']}</loc></url>"
        for item in sorted(all_items, key=lambda r: r["url"])
    ]

    new_lines: list[str] = []
    inserted = False
    for line in lines:
        if "https://www.turkbitig.com/isimler/" in line:
            if not inserted:
                new_lines.extend(isimler_urls)
                inserted = True
            continue
        if line.strip() == "</urlset>" and not inserted:
            new_lines.extend(isimler_urls)
            inserted = True
        new_lines.append(line)

    updated = "\n".join(new_lines) + "\n"
    if updated != original:
        SITEMAP_FILE.write_text(updated, encoding="utf-8")
        return True
    return False


def write_if_changed(path: Path, content: str) -> bool:
    if path.exists() and path.read_text(encoding="utf-8") == content:
        return False
    path.write_text(content, encoding="utf-8")
    return True


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate /isimler/ HTML pages from _tools/isimler.json")
    parser.add_argument("--clean", action="store_true", help="Remove HTML files in /isimler/ not present in isimler.json")
    parser.add_argument("--no-sitemap", action="store_true", help="Skip updating sitemap.xml")
    args = parser.parse_args()

    items = load_names()

    erkek_items = sorted((i for i in items if "erkek" in i["lists"]), key=lambda r: (tr_sort_key(r["name"]), r["url"]))
    kiz_items = sorted((i for i in items if "kiz" in i["lists"]), key=lambda r: (tr_sort_key(r["name"]), r["url"]))

    # Map each list to prev/next neighbors.
    # For unisex names (in both erkek & kiz), erkek is the primary chain so prev/next stays deterministic.
    neighbors: dict[str, tuple[str, str, str, str]] = {}

    for list_name, ordered in (("kiz", kiz_items), ("erkek", erkek_items)):
        list_href = f"/isimler/{list_name}.html"
        total = len(ordered)
        for idx, item in enumerate(ordered):
            if idx == 0:
                prev_href, prev_label = list_href, "Liste"
            else:
                prev_item = ordered[idx - 1]
                prev_href, prev_label = f"/isimler/{prev_item['url']}", prev_item["name"]

            if idx == total - 1:
                next_href, next_label = list_href, "Liste"
            else:
                next_item = ordered[idx + 1]
                next_href, next_label = f"/isimler/{next_item['url']}", next_item["name"]

            neighbors[item["url"]] = (prev_href, prev_label, next_href, next_label)

    ISIMLER_DIR.mkdir(exist_ok=True)
    changed_count = 0

    for item in items:
        prev_href, prev_label, next_href, next_label = neighbors[item["url"]]
        page_html = render_name_page(item, prev_href, prev_label, next_href, next_label)
        if write_if_changed(ISIMLER_DIR / item["url"], page_html):
            changed_count += 1

    erkek_html = render_list_page("erkek", erkek_items)
    kiz_html = render_list_page("kiz", kiz_items)

    if write_if_changed(ISIMLER_DIR / "erkek.html", erkek_html):
        changed_count += 1
    if write_if_changed(ISIMLER_DIR / "index.html", erkek_html):
        changed_count += 1
    if write_if_changed(ISIMLER_DIR / "kiz.html", kiz_html):
        changed_count += 1

    expected_files = {item["url"] for item in items} | {"index.html", "erkek.html", "kiz.html"}
    stale_files = sorted(p for p in ISIMLER_DIR.glob("*.html") if p.name not in expected_files)
    if stale_files:
        if args.clean:
            for sf in stale_files:
                sf.unlink()
            print(f"Removed {len(stale_files)} stale file(s): {[p.name for p in stale_files]}")
        else:
            print(f"Warning: {len(stale_files)} file(s) in isimler/ not in isimler.json (re-run with --clean to remove): {[p.name for p in stale_files]}")

    sitemap_changed = False if args.no_sitemap else sync_sitemap(items)

    print(
        f"Done: {len(items)} unique names ({len(erkek_items)} erkek, {len(kiz_items)} kız) | "
        f"{changed_count} HTML file(s) updated | sitemap.xml {'updated' if sitemap_changed else 'unchanged'}."
    )


if __name__ == "__main__":
    main()
