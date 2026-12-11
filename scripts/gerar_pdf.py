"""Gera um PDF único com a documentação final do LIBE (seções 1–7 + capa)."""

from __future__ import annotations

import base64
import mimetypes
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

try:
    import markdown
except ImportError:
    subprocess.check_call([sys.executable, "-m", "pip", "install", "markdown", "--quiet"])
    import markdown

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
OUT_PDF = ROOT / "LIBE-Documentacao-Final.pdf"
OUT_HTML = DOCS / "_documentacao_build.html"

SECTIONS = [
    DOCS / "1-Contexto.md",
    DOCS / "2-Planejamento-Projeto.md",
    DOCS / "3-Especificação.md",
    DOCS / "4-Projeto-Solucao.md",
    DOCS / "5-Interface-Sistema.md",
    DOCS / "6-Conclusão.md",
    DOCS / "7-Referências.md",
    DOCS / "apresentacao" / "README.md",
]

CHROME_CANDIDATES = [
    Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
    Path(r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"),
    Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
]

CSS = """
@page { size: A4; margin: 16mm 14mm 18mm 14mm; }
html, body {
  font-family: "Segoe UI", Calibri, Arial, sans-serif;
  font-size: 11pt;
  line-height: 1.45;
  color: #1f2937;
}
.capa {
  page-break-after: always;
  text-align: center;
  padding-top: 28mm;
}
.capa h1 { font-size: 28pt; color: #0f4c81; margin-bottom: 6px; page-break-before: auto; }
.capa .sub { color: #4b5563; margin: 4px 0; }
.capa ul { list-style: none; padding: 0; margin-top: 24px; text-align: left; display: inline-block; }
.capa a { color: #0f4c81; }
h1 {
  color: #0f4c81;
  border-bottom: 2px solid #0f4c81;
  padding-bottom: 6px;
  page-break-before: always;
  font-size: 18pt;
}
h2 { color: #1e3a5f; font-size: 14pt; margin-top: 1.4em; }
h3 { color: #334155; font-size: 12pt; }
h4, h5 { color: #475569; }
img {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 10px auto;
  page-break-inside: avoid;
}
table {
  border-collapse: collapse;
  width: 100%;
  margin: 12px 0 18px;
  font-size: 9.5pt;
  page-break-inside: auto;
}
th, td {
  border: 1px solid #cbd5e1;
  padding: 6px 8px;
  text-align: left;
  vertical-align: top;
}
th { background: #e8eef5; }
tr { page-break-inside: avoid; }
blockquote {
  border-left: 4px solid #0f4c81;
  margin: 12px 0;
  padding: 6px 12px;
  color: #475569;
  background: #f8fafc;
}
code { font-family: Consolas, "Courier New", monospace; font-size: 9.5pt; }
pre {
  background: #f1f5f9;
  padding: 10px;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
a { color: #0f4c81; }
p { orphans: 3; widows: 3; }
"""

CAPA_MD = """
# LIBE – Libras e Bem-Estar

**PUC Minas** — Análise e Desenvolvimento de Sistemas  
Trabalho Interdisciplinar: Aplicações Inovadoras — 2026/2

Documentação final consolidada (Sprint 5)

### Integrantes

- Maria — 
- Gabriela — 
- Gabriel — 
- Danilo — 
- João — 

**Orientadora:** Juliana Padilha

### Links da entrega

| Item | URL |
|------|-----|
| Aplicação (Vercel) | https://psg-ads-2026-2-p5-tiai-psg-ads-2026.vercel.app/ |
| Repositório GitHub | https://github.com/ICEI-PUC-Minas-PSG-ADS-TI/psg-ads-2026-2-p5-tiai-psg-ads-2026-2-p5-tiai-Libe.git |
| Vídeo de demonstração | https://youtu.be/Qcu-yNWWkoU |

[![Vídeo de demonstração do LIBE](https://img.youtube.com/vi/Qcu-yNWWkoU/hqdefault.jpg)](https://youtu.be/Qcu-yNWWkoU)
"""


def md_to_html(text: str) -> str:
    return markdown.markdown(
        text,
        extensions=["extra", "sane_lists", "nl2br", "toc"],
        output_format="html",
    )


def file_to_data_uri(path: Path) -> str:
    mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    if path.suffix.lower() == ".svg":
        mime = "image/svg+xml"
    data = path.read_bytes()
    return f"data:{mime};base64,{base64.b64encode(data).decode('ascii')}"


def download_to_cache(url: str, cache_dir: Path) -> Path | None:
    cache_dir.mkdir(parents=True, exist_ok=True)
    name = re.sub(r"[^a-zA-Z0-9._-]", "_", url.split("/")[-1]) or "remote"
    if "." not in name:
        name += ".jpg"
    dest = cache_dir / name
    if dest.exists() and dest.stat().st_size > 0:
        return dest
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0",
            "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            dest.write_bytes(resp.read())
        return dest if dest.stat().st_size > 0 else None
    except Exception as exc:
        print(f"Aviso: não baixou {url}: {exc}")
        return None


def embed_images(html: str) -> str:
    cache = DOCS / ".pdf-cache"

    def replace(match: re.Match[str]) -> str:
        prefix, src, suffix = match.group(1), match.group(2), match.group(3)
        if src.startswith("data:"):
            return match.group(0)
        local: Path | None = None
        if src.startswith(("http://", "https://")):
            local = download_to_cache(src, cache)
        else:
            candidate = (DOCS / src.lstrip("./")).resolve()
            if candidate.exists():
                local = candidate
        if local is None:
            print(f"Aviso: imagem ausente: {src}")
            return match.group(0)
        return f"{prefix}{file_to_data_uri(local)}{suffix}"

    return re.sub(r'(<img\b[^>]*\bsrc=")([^"]+)(")', replace, html, flags=re.I)


def find_browser() -> Path:
    for path in CHROME_CANDIDATES:
        if path.exists():
            return path
    raise FileNotFoundError("Chrome ou Edge não encontrados para imprimir o PDF.")


def build_html() -> str:
    parts = ['<section class="capa">', md_to_html(CAPA_MD), "</section>"]
    for path in SECTIONS:
        if not path.exists():
            raise FileNotFoundError(f"Seção não encontrada: {path}")
        text = path.read_text(encoding="utf-8")
        if path.name == "README.md":
            text = "# 8. Apresentação\n\n" + text
        parts.append(f'<section class="secao">{md_to_html(text)}</section>')
    body = embed_images("\n".join(parts))
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>LIBE – Documentação Final</title>
  <style>{CSS}</style>
</head>
<body>
{body}
</body>
</html>
"""


def print_pdf(html_path: Path, pdf_path: Path) -> None:
    browser = find_browser()
    html_uri = html_path.resolve().as_uri()
    pdf_path.parent.mkdir(parents=True, exist_ok=True)
    if pdf_path.exists():
        pdf_path.unlink()
    cmd = [
        str(browser),
        "--headless=new",
        "--disable-gpu",
        "--no-pdf-header-footer",
        "--run-all-compositor-stages-before-draw",
        "--virtual-time-budget=8000",
        f"--print-to-pdf={pdf_path.resolve()}",
        html_uri,
    ]
    subprocess.run(cmd, check=True, cwd=str(DOCS))
    if not pdf_path.exists() or pdf_path.stat().st_size < 10_000:
        raise RuntimeError("O PDF não foi gerado ou ficou vazio demais.")


def main() -> None:
    html = build_html()
    OUT_HTML.write_text(html, encoding="utf-8")
    try:
        print_pdf(OUT_HTML, OUT_PDF)
    finally:
        if OUT_HTML.exists():
            OUT_HTML.unlink()
    size_mb = OUT_PDF.stat().st_size / (1024 * 1024)
    print(f"PDF gerado: {OUT_PDF}")
    print(f"Tamanho: {size_mb:.1f} MB")


if __name__ == "__main__":
    main()
