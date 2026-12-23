"""
Gerar monografia em formato .docx com formatação ABNT.
Lê o arquivo Markdown e gera documento Word formatado.

Uso: python gerar_docx.py
"""

import re
import os
import sys
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn, nsdecls
from docx.oxml import parse_xml

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
MD_PATH = os.path.join(SCRIPT_DIR, "template", "PRINT6EI_Monografia.md")
OUT_PATH = os.path.join(SCRIPT_DIR, "PRINT6EI_Monografia.docx")
FIG_DIR = os.path.join(SCRIPT_DIR, "figures")

FONT = "Times New Roman"


def make_doc():
    doc = Document()
    for sec in doc.sections:
        sec.top_margin = Cm(3)
        sec.bottom_margin = Cm(2)
        sec.left_margin = Cm(3)
        sec.right_margin = Cm(2)
        sec.page_width = Cm(21)
        sec.page_height = Cm(29.7)

    s = doc.styles["Normal"]
    s.font.name = FONT
    s.font.size = Pt(12)
    s.font.color.rgb = RGBColor(0, 0, 0)
    s.paragraph_format.line_spacing_rule = WD_LINE_SPACING.MULTIPLE
    s.paragraph_format.line_spacing = 1.5
    s.paragraph_format.space_after = Pt(6)

    for lv in range(1, 5):
        h = doc.styles[f"Heading {lv}"]
        h.font.name = FONT
        h.font.color.rgb = RGBColor(0, 0, 0)
        h.font.bold = True
        h.font.size = Pt(14 if lv == 1 else 12)
        h.paragraph_format.space_before = Pt(24 if lv == 1 else 12)
        h.paragraph_format.space_after = Pt(12 if lv == 1 else 6)
        if lv == 1:
            h.paragraph_format.page_break_before = True
        if lv >= 3:
            h.font.italic = True

    return doc


def strip_md(text):
    """Remove markdown formatting markers for plain text."""
    t = text
    t = re.sub(r'\*\*\*(.+?)\*\*\*', r'\1', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'\1', t)
    t = re.sub(r'\*(.+?)\*', r'\1', t)
    t = re.sub(r'`(.+?)`', r'\1', t)
    t = re.sub(r'\$([^$]+)\$', r'\1', t)
    t = re.sub(r'\$\$([^$]+)\$\$', r'\1', t)
    t = re.sub(r'\[([^\]]+)\]\([^\)]+\)', r'\1', t)
    t = re.sub(r'!\[.*?\]\(.*?\)', '', t)
    return t.strip()


def add_para(doc, text, bold=False, italic=False, align=None, size=None,
             indent=None, space_before=None, space_after=None):
    """Add a simple paragraph."""
    p = doc.add_paragraph()
    if align:
        p.alignment = align
    if indent:
        p.paragraph_format.first_line_indent = indent
    if space_before is not None:
        p.paragraph_format.space_before = space_before
    if space_after is not None:
        p.paragraph_format.space_after = space_after
    run = p.add_run(strip_md(text))
    run.font.name = FONT
    run.font.size = size or Pt(12)
    run.bold = bold
    run.italic = italic
    return p


def add_heading(doc, text, level):
    """Add a heading."""
    clean = strip_md(text)
    if level == 1:
        clean = clean.upper()
    h = doc.add_heading(clean, level=min(level, 4))
    for r in h.runs:
        r.font.name = FONT
        r.font.color.rgb = RGBColor(0, 0, 0)
    return h


def add_table(doc, headers, rows):
    """Add a formatted table."""
    ncols = len(headers)
    t = doc.add_table(rows=1 + len(rows), cols=ncols)
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER

    for i, h in enumerate(headers):
        cell = t.rows[0].cells[i]
        cell.text = ""
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(strip_md(h))
        r.bold = True
        r.font.name = FONT
        r.font.size = Pt(10)
        shading = parse_xml(
            '<w:shd {} w:fill="D9E2F3" w:val="clear"/>'.format(nsdecls("w"))
        )
        cell._element.get_or_add_tcPr().append(shading)

    for ri, row in enumerate(rows):
        for ci, val in enumerate(row):
            if ci >= ncols:
                break
            cell = t.rows[ri + 1].cells[ci]
            cell.text = ""
            p = cell.paragraphs[0]
            r = p.add_run(strip_md(val))
            r.font.name = FONT
            r.font.size = Pt(10)

    doc.add_paragraph()


def process(doc, md):
    lines = md.split("\n")
    i = 0
    n = len(lines)
    tbl_hdr = None
    tbl_rows = []
    tbl_sep = False

    while i < n:
        line = lines[i]
        s = line.strip()

        # Skip base64 / image markers
        if s.startswith("[image1]:") or s == "***![][image1]***":
            i += 1
            continue

        # --- TABLE ---
        if s.startswith("|") and "|" in s[1:]:
            cells = [c.strip() for c in s.split("|")]
            cells = [c for c in cells if c]

            if cells and all(re.match(r'^[-:]+$', c) for c in cells):
                tbl_sep = True
                i += 1
                continue

            if tbl_hdr is None:
                tbl_hdr = cells
                tbl_sep = False
                tbl_rows = []
            elif tbl_sep:
                tbl_rows.append(cells)
            i += 1
            continue
        else:
            if tbl_hdr is not None:
                add_table(doc, tbl_hdr, tbl_rows)
                tbl_hdr = None
                tbl_rows = []
                tbl_sep = False

        # Empty
        if not s:
            i += 1
            continue

        # --- HEADINGS ---
        # **1 INTRODUCAO** or **2.1.2 Metodos**
        m = re.match(r'^\*\*(\d+(?:\.\d+)*)\s+(.+?)\*\*$', s)
        if m:
            num, title = m.group(1), m.group(2)
            lv = min(num.count(".") + 1, 4)
            add_heading(doc, f"{num} {title}", lv)
            i += 1
            continue

        # 1. **Objetivo**
        m = re.match(r'^(\d+)\.\s+\*\*(.+?)\*\*$', s)
        if m:
            add_heading(doc, f"{m.group(1)}. {m.group(2)}", 2)
            i += 1
            continue

        # Standalone bold section: **RESUMO**, **GLOSSÁRIO** etc
        m = re.match(r'^\*\*(RESUMO|ABSTRACT|LISTA DE .+|SUMÁRIO|REFERÊNCIAS|'
                      r'GLOSSÁRIO|AGRADECIMENTOS|APÊNDICE.*|ANEXO.*)\*\*$', s)
        if m:
            add_heading(doc, m.group(1), 1)
            i += 1
            continue

        # Italic sub-headings: *a) Rede de comunicação...*
        m = re.match(r'^\*([a-z]\).+)\*$', s)
        if m:
            add_para(doc, m.group(1), bold=True, italic=True,
                     space_before=Pt(12))
            i += 1
            continue

        # --- FIGURES ---
        if s.startswith("[INSERIR FIGURA"):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r = p.add_run("[INSERIR IMAGEM]")
            r.font.color.rgb = RGBColor(192, 0, 0)
            r.font.size = Pt(10)
            # Caption
            cap = strip_md(s.replace("[INSERIR FIGURA ", "").rstrip("]"))
            add_para(doc, cap, size=Pt(10),
                     align=WD_ALIGN_PARAGRAPH.CENTER)
            i += 1
            continue

        # **Figura N** or **Figura Na** — caption with file ref
        m = re.match(r'^\*\*Figura \d+[a-z]?\*\*\s*—\s*(.+)', s)
        if m:
            # Try to insert actual image
            img_m = re.search(r'figures/(fig_\w+\.(?:png|jpe?g))', s)
            if img_m:
                img_path = os.path.join(FIG_DIR, img_m.group(1))
                if os.path.exists(img_path):
                    p = doc.add_paragraph()
                    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    p.add_run().add_picture(img_path, width=Cm(14))
            # Caption
            cap = strip_md(re.sub(r'\(ver: figures/.+?\)', '', s))
            add_para(doc, cap, size=Pt(10),
                     align=WD_ALIGN_PARAGRAPH.CENTER)
            i += 1
            continue

        # **Fonte:** lines
        if s.startswith("**Fonte:**"):
            add_para(doc, strip_md(s), size=Pt(10),
                     align=WD_ALIGN_PARAGRAPH.CENTER,
                     space_after=Pt(12))
            i += 1
            continue

        # **Tabela N** — caption
        m = re.match(r'^\*\*Tabela \d+\*\*\s*—\s*(.+)', s)
        if m:
            add_para(doc, strip_md(s), bold=True, size=Pt(10),
                     space_before=Pt(12))
            i += 1
            continue

        # --- EQUATIONS ---
        if s.startswith("$$") and s.endswith("$$") and len(s) > 4:
            eq = s[2:-2].strip()
            add_para(doc, eq, italic=True,
                     align=WD_ALIGN_PARAGRAPH.CENTER)
            i += 1
            continue

        if s == "$$":
            # Multi-line equation
            i += 1
            eq_parts = []
            while i < n and lines[i].strip() != "$$":
                eq_parts.append(lines[i].strip())
                i += 1
            i += 1  # skip closing $$
            add_para(doc, " ".join(eq_parts), italic=True,
                     align=WD_ALIGN_PARAGRAPH.CENTER)
            continue

        # --- LISTS ---
        # Bullet: - item or * item
        m = re.match(r'^[-]\s+(.+)', s)
        if m:
            add_para(doc, f"\u2022  {strip_md(m.group(1))}",
                     indent=Cm(1.25))
            i += 1
            continue

        # Numbered: 1. item (but not "1. **Heading**")
        m = re.match(r'^(\d+)\.\s+(?!\*\*)(.+)', s)
        if m:
            add_para(doc, f"{m.group(1)}. {strip_md(m.group(2))}",
                     indent=Cm(1.25))
            i += 1
            continue

        # Lettered: a) item
        m = re.match(r'^([a-z])\)\s+(.+)', s)
        if m:
            add_para(doc, strip_md(s), indent=Cm(1.25))
            i += 1
            continue

        # --- GLOSSARY / ABBREVIATIONS ---
        m = re.match(r'^\*\*(.+?)\*\*\s*—\s*(.+)$', s)
        if m:
            p = doc.add_paragraph()
            r1 = p.add_run(strip_md(m.group(1)))
            r1.bold = True
            r1.font.name = FONT
            r1.font.size = Pt(12)
            r2 = p.add_run(f" — {strip_md(m.group(2))}")
            r2.font.name = FONT
            r2.font.size = Pt(12)
            i += 1
            continue

        # Abbreviation: XX — description
        m = re.match(r'^([A-Z][A-Z\-]+)\s+—\s+(.+)$', s)
        if m:
            p = doc.add_paragraph()
            r1 = p.add_run(m.group(1))
            r1.bold = True
            r1.font.name = FONT
            r1.font.size = Pt(12)
            r2 = p.add_run(f" — {strip_md(m.group(2))}")
            r2.font.name = FONT
            r2.font.size = Pt(12)
            i += 1
            continue

        # Symbol: $x$ — description
        m = re.match(r'^\$([^$]+)\$\s*—\s*(.+)$', s)
        if m:
            p = doc.add_paragraph()
            r1 = p.add_run(m.group(1))
            r1.italic = True
            r1.font.name = FONT
            r1.font.size = Pt(12)
            r2 = p.add_run(f" — {strip_md(m.group(2))}")
            r2.font.name = FONT
            r2.font.size = Pt(12)
            i += 1
            continue

        # Signature lines
        if s.startswith("\\_") or s.startswith("___"):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r = p.add_run("_" * 40)
            r.font.name = FONT
            i += 1
            continue

        # --- CENTERED BOLD (cover page) ---
        if s.startswith("**") and s.endswith("**") and len(s) < 300:
            inner = s[2:-2]
            add_para(doc, inner, bold=True,
                     align=WD_ALIGN_PARAGRAPH.CENTER)
            i += 1
            continue

        # --- REGULAR PARAGRAPH ---
        add_para(doc, s, indent=Cm(1.25))
        i += 1

    # Flush remaining table
    if tbl_hdr is not None:
        add_table(doc, tbl_hdr, tbl_rows)


def main():
    print("Lendo monografia...", flush=True)
    with open(MD_PATH, "r", encoding="utf-8") as f:
        md = f.read()

    print("Criando documento Word ABNT...", flush=True)
    doc = make_doc()

    print("Processando conteúdo...", flush=True)
    process(doc, md)

    print(f"Salvando: {OUT_PATH}", flush=True)
    doc.save(OUT_PATH)

    kb = os.path.getsize(OUT_PATH) // 1024
    print(f"\nGerado: {os.path.basename(OUT_PATH)} ({kb} KB)")
    print("  Abra no Word para revisar formatação e inserir figuras.")


if __name__ == "__main__":
    main()
