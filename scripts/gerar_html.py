"""
Converte a monografia Markdown em HTML standalone com:
- Imagens embutidas em base64
- MathJax para renderização de equações LaTeX
- CSS acadêmico responsivo
"""

import re
import base64
import os

TEMPLATE_PATH = "Template/PRINT6EI_Monografia.md"
FIGURES_DIR = "figures"
OUTPUT_PATH = "monografia_preview.html"


def read_file(path):
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def img_to_base64(path):
    with open(path, "rb") as f:
        data = base64.b64encode(f.read()).decode("utf-8")
    ext = path.rsplit(".", 1)[-1].lower()
    mime = {"png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg"}.get(ext, "image/png")
    return f"data:{mime};base64,{data}"


def md_to_html(md_text):
    """Conversão básica Markdown → HTML (sem bibliotecas externas)."""
    lines = md_text.split("\n")
    html_lines = []
    in_table = False
    in_list = False
    in_paragraph = False
    table_header_done = False

    i = 0
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        # --- Imagem base64 embutida no markdown original (logo) ---
        if stripped.startswith("[image1]:"):
            i += 1
            continue

        if stripped == "***![][image1]***":
            # Logo SENAI — pular ou inserir placeholder
            html_lines.append('<p style="text-align:center; color:#999;">[Logo SENAI]</p>')
            i += 1
            continue

        # --- Tabelas ---
        if "|" in stripped and stripped.startswith("|"):
            if not in_table:
                in_table = True
                table_header_done = False
                html_lines.append('<table>')
            # Separador de cabeçalho
            if re.match(r'^\|[\s\-:|]+\|$', stripped):
                table_header_done = True
                i += 1
                continue
            cells = [c.strip() for c in stripped.split("|")[1:-1]]
            tag = "th" if not table_header_done else "td"
            row = "<tr>" + "".join(f"<{tag}>{inline_format(c)}</{tag}>" for c in cells) + "</tr>"
            html_lines.append(row)
            i += 1
            continue
        else:
            if in_table:
                html_lines.append("</table>")
                in_table = False
                table_header_done = False

        # --- Listas (- item) ---
        if stripped.startswith("- ") or stripped.startswith("* "):
            if not in_list:
                in_list = True
                html_lines.append("<ul>")
            content = stripped[2:]
            html_lines.append(f"<li>{inline_format(content)}</li>")
            i += 1
            continue
        elif stripped.startswith("1. ") or stripped.startswith("2. ") or stripped.startswith("3. ") or stripped.startswith("4. "):
            if re.match(r'^\d+\.\s', stripped):
                if not in_list:
                    in_list = True
                    html_lines.append("<ol>")
                content = re.sub(r'^\d+\.\s', '', stripped)
                html_lines.append(f"<li>{inline_format(content)}</li>")
                i += 1
                continue
        else:
            if in_list:
                # Check if it's a continuation or end
                if stripped == "":
                    html_lines.append("</ul>" if "</ul>" not in html_lines[-5:] else "</ol>")
                    in_list = False

        # --- Headings ---
        if stripped.startswith("######"):
            html_lines.append(f"<h6>{inline_format(stripped[6:].strip())}</h6>")
            i += 1
            continue
        if stripped.startswith("#####"):
            html_lines.append(f"<h5>{inline_format(stripped[5:].strip())}</h5>")
            i += 1
            continue
        if stripped.startswith("####"):
            html_lines.append(f"<h4>{inline_format(stripped[4:].strip())}</h4>")
            i += 1
            continue
        if stripped.startswith("###"):
            html_lines.append(f"<h3>{inline_format(stripped[3:].strip())}</h3>")
            i += 1
            continue
        if stripped.startswith("##"):
            html_lines.append(f"<h2>{inline_format(stripped[2:].strip())}</h2>")
            i += 1
            continue
        if stripped.startswith("#"):
            html_lines.append(f"<h1>{inline_format(stripped[1:].strip())}</h1>")
            i += 1
            continue

        # --- Block equations $$ ... $$ ---
        if stripped.startswith("$$"):
            eq_lines = [stripped[2:]]
            i += 1
            while i < len(lines) and "$$" not in lines[i]:
                eq_lines.append(lines[i])
                i += 1
            if i < len(lines):
                eq_lines.append(lines[i].replace("$$", ""))
                i += 1
            eq_text = "\n".join(eq_lines).strip()
            html_lines.append(f'<div class="equation">\\[{eq_text}\\]</div>')
            continue

        # --- [INSERIR FIGURA ...] placeholders ---
        if stripped.startswith("[INSERIR FIGURA"):
            html_lines.append(f'<div class="figure-placeholder">{inline_format(stripped)}</div>')
            i += 1
            continue

        # --- Matplotlib figure references ---
        if "*(ver: figures/" in stripped:
            match = re.search(r'\(ver:\s*figures/([^)]+)\)', stripped)
            if match:
                fname = match.group(1)
                fpath = os.path.join(FIGURES_DIR, fname)
                caption = stripped.split("*(ver:")[0].strip()
                if os.path.exists(fpath):
                    b64 = img_to_base64(fpath)
                    html_lines.append(f'<div class="figure">')
                    html_lines.append(f'<img src="{b64}" alt="{fname}">')
                    html_lines.append(f'<p class="caption">{inline_format(caption)}</p>')
                    html_lines.append(f'</div>')
                else:
                    html_lines.append(f'<p class="caption">{inline_format(stripped)}</p>')
                i += 1
                continue

        # --- Bold-only lines as section headers ---
        bold_header = re.match(r'^\*\*(\d[\d.]*\s.+)\*\*$', stripped)
        if bold_header:
            text = bold_header.group(1)
            depth = text.count(".")
            tag = f"h{min(depth + 2, 5)}"
            html_lines.append(f"<{tag}>{inline_format(text)}</{tag}>")
            i += 1
            continue

        # Bold-only lines as generic headers
        bold_header2 = re.match(r'^\*\*([A-ZÁÉÍÓÚÂÊÔÃÕÇ\s]+)\*\*$', stripped)
        if bold_header2:
            text = bold_header2.group(1)
            html_lines.append(f"<h2>{text}</h2>")
            i += 1
            continue

        # --- Empty line ---
        if stripped == "":
            if in_list:
                html_lines.append("</ul>")
                in_list = False
            html_lines.append("")
            i += 1
            continue

        # --- Regular paragraph ---
        html_lines.append(f"<p>{inline_format(stripped)}</p>")
        i += 1

    if in_table:
        html_lines.append("</table>")
    if in_list:
        html_lines.append("</ul>")

    return "\n".join(html_lines)


def inline_format(text):
    """Formata inline: bold, italic, code, links, math."""
    # Escape HTML (exceto tags que vamos criar)
    # text = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

    # Inline math $...$ (não $$..)
    text = re.sub(r'(?<!\$)\$(?!\$)(.+?)(?<!\$)\$(?!\$)', r'\\(\1\\)', text)

    # Bold + Italic ***text***
    text = re.sub(r'\*\*\*(.+?)\*\*\*', r'<strong><em>\1</em></strong>', text)
    # Bold **text**
    text = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', text)
    # Italic *text*
    text = re.sub(r'\*(.+?)\*', r'<em>\1</em>', text)
    # Inline code `text`
    text = re.sub(r'`(.+?)`', r'<code>\1</code>', text)
    # Links [text](url)
    text = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', text)

    return text


def build_html(body_html):
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Monografia — Sistema de Controle e Automação de Carga para MIT</title>
<script>
  window.MathJax = {{
    tex: {{ inlineMath: [['\\\\(','\\\\)']], displayMath: [['\\\\[','\\\\]']] }},
    options: {{ skipHtmlTags: ['script','noscript','style','textarea','pre','code'] }}
  }};
</script>
<script src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js" async></script>
<style>
  :root {{
    --accent: #1f4e79;
    --bg: #fdfdfd;
    --text: #222;
    --border: #ccc;
    --placeholder-bg: #fff3cd;
    --placeholder-border: #e6a817;
  }}
  * {{ box-sizing: border-box; }}
  body {{
    font-family: 'Georgia', 'Times New Roman', serif;
    line-height: 1.75;
    color: var(--text);
    background: var(--bg);
    max-width: 900px;
    margin: 0 auto;
    padding: 40px 30px;
  }}
  h1 {{ font-size: 1.6em; color: var(--accent); border-bottom: 2px solid var(--accent); padding-bottom: 6px; margin-top: 50px; }}
  h2 {{ font-size: 1.35em; color: var(--accent); margin-top: 40px; }}
  h3 {{ font-size: 1.15em; color: #333; margin-top: 30px; }}
  h4 {{ font-size: 1.05em; color: #444; margin-top: 24px; font-style: italic; }}
  h5 {{ font-size: 1em; color: #555; }}
  p {{ text-align: justify; margin: 10px 0; text-indent: 0; }}
  strong {{ color: #1a1a1a; }}
  code {{ background: #f0f0f0; padding: 1px 5px; border-radius: 3px; font-size: 0.92em; }}
  table {{
    width: 100%;
    border-collapse: collapse;
    margin: 18px 0;
    font-size: 0.93em;
  }}
  th, td {{
    border: 1px solid var(--border);
    padding: 8px 12px;
    text-align: left;
  }}
  th {{
    background: var(--accent);
    color: white;
    font-weight: 600;
  }}
  tr:nth-child(even) td {{ background: #f7f9fc; }}
  .figure {{
    text-align: center;
    margin: 28px 0;
    page-break-inside: avoid;
  }}
  .figure img {{
    max-width: 100%;
    height: auto;
    border: 1px solid #ddd;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  }}
  .caption {{
    font-size: 0.9em;
    color: #555;
    margin-top: 8px;
    font-style: italic;
  }}
  .figure-placeholder {{
    background: var(--placeholder-bg);
    border: 2px dashed var(--placeholder-border);
    border-radius: 8px;
    padding: 20px 24px;
    margin: 24px 0;
    text-align: center;
    font-size: 0.92em;
    color: #856404;
    line-height: 1.6;
  }}
  .equation {{
    text-align: center;
    margin: 20px 0;
    font-size: 1.1em;
  }}
  ul, ol {{ margin: 10px 0 10px 24px; }}
  li {{ margin: 4px 0; }}
  a {{ color: var(--accent); }}
  hr {{ border: none; border-top: 1px solid #ddd; margin: 30px 0; }}
  @media print {{
    body {{ max-width: 100%; padding: 20px; font-size: 11pt; }}
    .figure-placeholder {{ break-inside: avoid; }}
    .figure {{ break-inside: avoid; }}
  }}
</style>
</head>
<body>
{body_html}
</body>
</html>"""


def main():
    print("Lendo monografia...")
    md_text = read_file(TEMPLATE_PATH)

    print("Convertendo Markdown para HTML...")
    body = md_to_html(md_text)

    print("Montando HTML final com imagens embutidas...")
    html = build_html(body)

    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        f.write(html)

    size_kb = os.path.getsize(OUTPUT_PATH) / 1024
    print(f"\nArquivo gerado: {OUTPUT_PATH} ({size_kb:.0f} KB)")
    print("  Abra no navegador para visualizar com equações e imagens.")


if __name__ == "__main__":
    main()
