"""Génère les pages du site (index.html, projets.html, ...) à partir de src/site.html."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = {
    "index": "Sara Oulcaid · Industrie, business et data",
    "projets": "Projets · Sara Oulcaid",
    "stages": "Stages · Sara Oulcaid",
    "competences": "Compétences · Sara Oulcaid",
    "formation": "Formation · Sara Oulcaid",
    "engagements": "Engagements · Sara Oulcaid",
    "cv": "CV · Sara Oulcaid",
    "contact": "Contact · Sara Oulcaid",
}
# ancres internes devenues des pages
LINKS = {f'href="#{p}"': f'href="{p}.html"' for p in PAGES if p != "index"}
LINKS['href="#accueil"'] = 'href="index.html"'

# blocs de contenu, dans l'ordre du fichier source, et la page qui garde chacun
BLOCKS = [
    ('<div id="accueil" class="part">', "index"),
    ('<div id="s-explore" class="part">', "index"),
    ('<div id="s-projets" class="part">', "projets"),
    ('<div class="marquee" aria-hidden="true">', "projets"),
    ('<div id="s-stages" class="part">', "stages"),
    ('<div id="s-competences" class="part">', "competences"),
    ('<div class="marquee alt" aria-hidden="true">', "competences"),
    ('<div id="s-formation" class="part">', "formation"),
    ('<div id="s-engagements" class="part">', "engagements"),
    ('<section id="cv" class="part">', "cv"),
    ('<div id="s-contact" class="part">', "contact"),
]


def keep_only(html, page):
    starts = []
    for marker, owner in BLOCKS:
        i = html.find("\n" + marker)
        assert i >= 0, marker
        starts.append((i, owner))
    end = html.find("\n<script", starts[-1][0])
    out, pos = [], 0
    for k, (i, owner) in enumerate(starts):
        j = starts[k + 1][0] if k + 1 < len(starts) else end
        out.append(html[pos:i])
        if owner == page:
            out.append(html[i:j])
        pos = j
    out.append(html[pos:])
    return "".join(out)


src = (ROOT / "src" / "site.html").read_text(encoding="utf-8")
base_title = PAGES["index"]
for page, title in PAGES.items():
    html = keep_only(src, page)
    for a, b in LINKS.items():
        html = html.replace(a, b)
    html = html.replace("<body", f'<body data-page="{page}"', 1)
    html = html.replace(f"<title>{base_title}</title>", f"<title>{title}</title>", 1)
    if page != "index":
        html = html.replace('href="https://sara-oulcaid.vercel.app/"', f'href="https://sara-oulcaid.vercel.app/{page}.html"', 1)
        html = html.replace(f'<a href="{page}.html">', f'<a class="cur" aria-current="page" href="{page}.html">', 1)
        html = html.replace(f'<a class="opt" href="{page}.html">', f'<a class="opt cur" aria-current="page" href="{page}.html">', 1)
    (ROOT / f"{page}.html").write_text(html, encoding="utf-8")
    print("écrit", f"{page}.html")
