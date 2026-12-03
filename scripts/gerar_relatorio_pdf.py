"""Gera RELATORIO-FINAL.pdf a partir de RELATORIO-FINAL.md usando biblioteca padrão e Chromium."""
from __future__ import annotations

import argparse
import html
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

INLINE_PATTERN = re.compile(r"(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))")
TABLE_SEP_RE = re.compile(r"^\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$")

PRINT_CSS = """
@page {
  size: A4;
  margin: 18mm 16mm 18mm 16mm;
}
* { box-sizing: border-box; }
body {
  font-family: "Noto Sans", "Liberation Sans", Arial, sans-serif;
  color: #16202a;
  font-size: 9.8pt;
  line-height: 1.5;
  margin: 0;
}
h1 {
  font-size: 16pt;
  line-height: 1.2;
  color: #0b1f33;
  border-bottom: 2px solid #0072b2;
  padding-bottom: 6pt;
  margin: 0 0 10pt 0;
}
h2 {
  font-size: 12.2pt;
  line-height: 1.25;
  color: #0b1f33;
  margin: 16pt 0 6pt 0;
  border-bottom: 1px solid #d5dde5;
  padding-bottom: 3pt;
  break-after: avoid;
}
h3 {
  font-size: 10.5pt;
  line-height: 1.25;
  color: #1b3650;
  margin: 11pt 0 4pt 0;
  break-after: avoid;
}
p { margin: 0 0 7pt 0; }
blockquote {
  margin: 8pt 0 10pt 0;
  padding: 8pt 11pt;
  background: #f4f7fa;
  border: 1px solid #d5dde5;
  border-radius: 4pt;
  font-size: 9.4pt;
  break-inside: avoid;
}
blockquote p:last-child { margin-bottom: 0; }
ul, ol { margin: 4pt 0 8pt 0; padding-left: 16pt; }
li { margin-bottom: 3pt; }
hr { border: 0; border-top: 1px solid #d5dde5; margin: 12pt 0; }
code {
  font-family: "Noto Sans Mono", "Liberation Mono", monospace;
  font-size: 8.6pt;
  background: #eef3f7;
  padding: 1pt 3pt;
  border-radius: 2pt;
}
pre {
  background: #f4f7fa;
  border: 1px solid #d5dde5;
  border-radius: 4pt;
  padding: 8pt 10pt;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  break-inside: avoid;
  margin: 6pt 0 10pt 0;
}
pre code { background: none; padding: 0; font-size: 8.5pt; }
table {
  width: 100%;
  border-collapse: collapse;
  margin: 7pt 0 11pt 0;
  font-size: 8.5pt;
  break-inside: avoid;
}
th, td {
  border: 1px solid #cfd8e3;
  padding: 4.5pt 6pt;
  vertical-align: top;
  text-align: left;
}
th {
  background: #edf3f8;
  color: #0b1f33;
  font-weight: 700;
}
tr:nth-child(even) td { background: #fafcfe; }
a { color: #005a8d; text-decoration: none; }
"""


def render_inline(text: str) -> str:
    """Converte negrito, código inline e links Markdown em HTML seguro."""
    parts: list[str] = []
    pos = 0
    for match in INLINE_PATTERN.finditer(text):
        if match.start() > pos:
            parts.append(html.escape(text[pos:match.start()]))
        token = match.group(0)
        if token.startswith("**") and token.endswith("**"):
            parts.append(f"<strong>{render_inline(token[2:-2])}</strong>")
        elif token.startswith("*") and token.endswith("*"):
            parts.append(f"<em>{render_inline(token[1:-1])}</em>")
        elif token.startswith("`") and token.endswith("`"):
            parts.append(f"<code>{html.escape(token[1:-1])}</code>")
        else:
            label, url = token[1:-1].split("](", 1)
            safe_url = html.escape(url, quote=True)
            parts.append(f'<a href="{safe_url}">{html.escape(label)}</a>')
        pos = match.end()
    if pos < len(text):
        parts.append(html.escape(text[pos:]))
    return "".join(parts)


def split_row(line: str) -> list[str]:
    stripped = line.strip().strip("|")
    return [cell.strip() for cell in stripped.split("|")]


def parse_alignments(sep_line: str) -> list[str]:
    aligns: list[str] = []
    for cell in split_row(sep_line):
        left = cell.startswith(":")
        right = cell.endswith(":")
        if left and right:
            aligns.append("center")
        elif right:
            aligns.append("right")
        else:
            aligns.append("left")
    return aligns


def markdown_to_html(md_text: str) -> str:
    """Converte subconjunto estruturado de Markdown (títulos, listas, tabelas, código) em HTML."""
    lines = md_text.splitlines()
    out: list[str] = []
    i = 0
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()
        if not stripped:
            i += 1
            continue
        if stripped.startswith("```"):
            i += 1
            code_lines: list[str] = []
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code_lines.append(html.escape(lines[i]))
                i += 1
            out.append("<pre><code>" + "\n".join(code_lines) + "</code></pre>")
            i += 1
            continue
        if stripped == "---":
            out.append("<hr />")
            i += 1
            continue
        if stripped.startswith("#"):
            level = len(stripped) - len(stripped.lstrip("#"))
            level = max(1, min(level, 4))
            content = stripped[level:].strip()
            out.append(f"<h{level}>{render_inline(content)}</h{level}>")
            i += 1
            continue
        if stripped.startswith(">"):
            quote_lines: list[str] = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                quote_lines.append(lines[i].strip().lstrip(">").strip())
                i += 1
            out.append(f"<blockquote><p>{render_inline(' '.join(quote_lines))}</p></blockquote>")
            continue
        if "|" in stripped and i + 1 < len(lines) and TABLE_SEP_RE.match(lines[i + 1].strip()):
            headers = split_row(stripped)
            aligns = parse_alignments(lines[i + 1])
            i += 2
            rows_html = ["<table><thead><tr>"]
            for idx, header in enumerate(headers):
                align = aligns[idx] if idx < len(aligns) else "left"
                rows_html.append(f'<th style="text-align:{align}">{render_inline(header)}</th>')
            rows_html.append("</tr></thead><tbody>")
            while i < len(lines) and "|" in lines[i] and lines[i].strip():
                cells = split_row(lines[i])
                rows_html.append("<tr>")
                for idx, cell in enumerate(cells):
                    align = aligns[idx] if idx < len(aligns) else "left"
                    rows_html.append(f'<td style="text-align:{align}">{render_inline(cell)}</td>')
                rows_html.append("</tr>")
                i += 1
            rows_html.append("</tbody></table>")
            out.append("".join(rows_html))
            continue
        if re.match(r"^(\d+\.|-)\s+", stripped):
            ordered = bool(re.match(r"^\d+\.\s+", stripped))
            tag = "ol" if ordered else "ul"
            items: list[str] = []
            while i < len(lines):
                curr = lines[i].strip()
                if ordered and re.match(r"^\d+\.\s+", curr):
                    items.append(re.sub(r"^\d+\.\s+", "", curr))
                    i += 1
                elif not ordered and curr.startswith("- "):
                    items.append(curr[2:].strip())
                    i += 1
                else:
                    break
            out.append(f"<{tag}>" + "".join(f"<li>{render_inline(item)}</li>" for item in items) + f"</{tag}>")
            continue
        para_lines = [stripped]
        i += 1
        while i < len(lines):
            nxt = lines[i].strip()
            if not nxt or nxt.startswith(("#", ">", "```", "- ")) or nxt == "---" or re.match(r"^\d+\.\s+", nxt) or ("|" in nxt and i + 1 < len(lines) and TABLE_SEP_RE.match(lines[i + 1].strip())):
                break
            para_lines.append(nxt)
            i += 1
        out.append(f"<p>{render_inline(' '.join(para_lines))}</p>")

    body = "\n".join(out)
    return (
        "<!DOCTYPE html><html lang=\"pt-BR\"><head><meta charset=\"utf-8\" />"
        "<title>Relatório Final — Security Analysis</title>"
        f"<style>{PRINT_CSS}</style></head><body>{body}</body></html>"
    )


def find_browser() -> str:
    for candidate in ("chromium", "chromium-browser", "google-chrome"):
        found = shutil.which(candidate)
        if found:
            return found
    raise FileNotFoundError("Chromium ou Google Chrome não encontrado para gerar PDF.")


def generate_pdf(md_path: Path, pdf_path: Path) -> None:
    html_doc = markdown_to_html(md_path.read_text(encoding="utf-8"))
    browser = find_browser()
    with tempfile.TemporaryDirectory() as tmp:
        html_file = Path(tmp) / "relatorio.html"
        html_file.write_text(html_doc, encoding="utf-8")
        cmd = [
            browser,
            "--headless",
            "--disable-gpu",
            "--no-sandbox",
            "--no-pdf-header-footer",
            f"--print-to-pdf={pdf_path.resolve()}",
            html_file.resolve().as_uri(),
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entrada", type=Path, default=root / "RELATORIO-FINAL.md")
    parser.add_argument("--saida", type=Path, default=root / "RELATORIO-FINAL.pdf")
    args = parser.parse_args()
    generate_pdf(args.entrada, args.saida)
    print(f"PDF gerado em {args.saida} ({args.saida.stat().st_size} bytes)")
