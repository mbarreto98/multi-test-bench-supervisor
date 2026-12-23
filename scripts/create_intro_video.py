"""
Gera um PowerPoint auto-temporizado para servir como video de introducao.
Exportar como video pelo PowerPoint: Arquivo > Exportar > Criar Video > Full HD (1080p)

Sequencia narrativa:
1. Tractian (logo/texto) - 4s
2. Vista geral do lab - 5s
3. Bancada dinamometro (nosso projeto!) - 5s
4. Motores ABB/WEG - 4s
5. Bomba centrifuga - 4s
6. Bancada de rolamentos + ventilador - 4s
7. Compressores (Atlas Copco) - 4s
8. Compressor parafuso GA75 - 4s
9. Esteira transportadora - 4s
10. Slide final: "Onde este projeto nasceu" - 4s
"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
import os

PHOTOS_DIR = os.path.dirname(os.path.abspath(__file__))
OUTPUT = os.path.join(PHOTOS_DIR, "intro_dslab.pptx")

# Slide dimensions: 16:9 widescreen
SLIDE_W = Inches(13.333)
SLIDE_H = Inches(7.5)

# Colors
TRACTIAN_BLUE = RGBColor(0x21, 0x88, 0xFF)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
BLACK = RGBColor(0x00, 0x00, 0x00)
DARK_BG = RGBColor(0x0A, 0x0A, 0x14)
SEMI_BLACK = RGBColor(0x10, 0x10, 0x1A)

def add_fullscreen_image(slide, img_path):
    """Add image covering entire slide."""
    slide.shapes.add_picture(img_path, 0, 0, SLIDE_W, SLIDE_H)

def add_dark_overlay(slide, opacity_pct=40):
    """Add semi-transparent dark rectangle over entire slide for text readability."""
    shape = slide.shapes.add_shape(
        1,  # MSO_SHAPE.RECTANGLE
        0, 0, SLIDE_W, SLIDE_H
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = BLACK
    # python-pptx doesn't support transparency directly on shapes via fill,
    # but we can set it via line and shadow workaround
    shape.line.fill.background()
    # Use a gradient with alpha instead
    shape.fill.solid()
    shape.fill.fore_color.rgb = RGBColor(0, 0, 0)

def add_bottom_bar(slide):
    """Add dark bottom bar for text."""
    bar_h = Inches(1.8)
    bar_y = SLIDE_H - bar_h
    shape = slide.shapes.add_shape(1, 0, bar_y, SLIDE_W, bar_h)
    shape.fill.solid()
    shape.fill.fore_color.rgb = DARK_BG
    shape.line.fill.background()
    return bar_y

def add_text_box(slide, left, top, width, height, text, font_size=28,
                 color=WHITE, bold=False, alignment=PP_ALIGN.LEFT, font_name="Calibri"):
    """Add a text box with styled text."""
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = text
    p.font.size = Pt(font_size)
    p.font.color.rgb = color
    p.font.bold = bold
    p.font.name = font_name
    p.alignment = alignment
    return txBox

def set_slide_timing(slide, seconds):
    """Set auto-advance timing for the slide."""
    # python-pptx doesn't have direct API for slide timing,
    # we'll add it via XML manipulation
    from lxml import etree
    nsmap = {'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
             'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
             'p': 'http://schemas.openxmlformats.org/presentationml/2006/main'}

    sld = slide._element
    # Find or create transition element
    transition = sld.find('{http://schemas.openxmlformats.org/presentationml/2006/main}transition')
    if transition is None:
        transition = etree.SubElement(sld, '{http://schemas.openxmlformats.org/presentationml/2006/main}transition')
        # Insert after the last element
    transition.set('spd', 'slow')
    transition.set('advClick', '0')  # Don't advance on click
    transition.set('advTm', str(seconds * 1000))  # Advance time in milliseconds

    # Add fade transition
    fade = etree.SubElement(transition, '{http://schemas.openxmlformats.org/presentationml/2006/main}fade')
    fade.set('thruBlk', '1')


def create_presentation():
    prs = Presentation()
    # Set 16:9
    prs.slide_width = SLIDE_W
    prs.slide_height = SLIDE_H

    blank_layout = prs.slide_layouts[6]  # Blank layout

    slides_data = [
        # (image_file, title, subtitle, duration_seconds)
        (None, "TRACTIAN", "Data Science Lab", 4),
        ("general-lab-view.png",
         "Laboratorio Industrial",
         "Ambiente dedicado a ensaios e caracterizacao\nde equipamentos com ativos industriais reais", 5),
        ("dynamometer-benche.jpeg",
         "Bancada Multiensaio — Dinamometro",
         "Dois motores acoplados com inversores WEG\nO projeto deste trabalho nasceu aqui", 5),
        ("ABB-motors.jpeg",
         "Motores de Inducao Trifasicos",
         "Diferentes potencias e fabricantes\npara validacao de sensores e algoritmos", 4),
        ("centrifugal-pump.jpeg",
         "Bomba Centrifuga",
         "Sistema hidraulico com painel de comando\ne instrumentacao para coleta de dados", 4),
        ("bearing-test-benche.jpeg",
         "Bancada de Rolamentos e Ventilador Axial",
         "Ensaios de vibracao, ultrassom\ne analise de falhas em mancais", 4),
        ("compressors.jpeg",
         "Compressores Industriais",
         "Atlas Copco e Ingersoll Rand\ncompressores reais para estudo de padroes de falha", 4),
        ("screw-compressor-GA75.jpeg",
         "Compressor Parafuso GA75",
         "75 kW — ativo de grande porte\npara validacao de sensores em condicoes reais", 4),
        ("conveyor-belt.jpeg",
         "Esteira Transportadora",
         "Transmissao por correia, polias e mancais\nmonitoramento de vibração e temperatura", 4),
        (None, "Onde este projeto nasceu",
         "Multi-Test Bench Supervisor\nSistema de Automacao e Supervisao\npara Bancada Multiensaio", 4),
    ]

    for i, (img_file, title, subtitle, duration) in enumerate(slides_data):
        slide = prs.slides.add_slide(blank_layout)

        if img_file:
            # Photo slide with bottom bar
            img_path = os.path.join(PHOTOS_DIR, img_file)
            if os.path.exists(img_path):
                add_fullscreen_image(slide, img_path)

            bar_y = add_bottom_bar(slide)

            # Title
            add_text_box(slide,
                         Inches(0.8), bar_y + Inches(0.2),
                         Inches(11), Inches(0.6),
                         title, font_size=28, color=WHITE, bold=True)

            # Subtitle
            add_text_box(slide,
                         Inches(0.8), bar_y + Inches(0.8),
                         Inches(11), Inches(0.8),
                         subtitle, font_size=16, color=RGBColor(0xAA, 0xAA, 0xBB), bold=False)

        else:
            # Text-only slide (Tractian intro or closing)
            bg = slide.background
            fill = bg.fill
            fill.solid()
            fill.fore_color.rgb = DARK_BG

            if i == 0:
                # TRACTIAN title slide
                add_text_box(slide,
                             Inches(0), Inches(2.0),
                             SLIDE_W, Inches(1.5),
                             title, font_size=60, color=TRACTIAN_BLUE, bold=True,
                             alignment=PP_ALIGN.CENTER)
                add_text_box(slide,
                             Inches(0), Inches(3.5),
                             SLIDE_W, Inches(1.0),
                             subtitle, font_size=28, color=RGBColor(0x88, 0x88, 0x99),
                             alignment=PP_ALIGN.CENTER)
            else:
                # Closing slide
                add_text_box(slide,
                             Inches(0), Inches(1.8),
                             SLIDE_W, Inches(1.2),
                             title, font_size=44, color=TRACTIAN_BLUE, bold=True,
                             alignment=PP_ALIGN.CENTER)
                add_text_box(slide,
                             Inches(0), Inches(3.5),
                             SLIDE_W, Inches(2.0),
                             subtitle, font_size=22, color=RGBColor(0xAA, 0xAA, 0xBB),
                             alignment=PP_ALIGN.CENTER)

        # Set auto-advance timing
        set_slide_timing(slide, duration)

    prs.save(OUTPUT)
    print(f"Apresentacao salva em: {OUTPUT}")
    print(f"Total de slides: {len(slides_data)}")
    print(f"Duracao total: {sum(d for _, _, _, d in slides_data)}s")
    print()
    print("Para exportar como video:")
    print("  1. Abra o .pptx no PowerPoint")
    print("  2. Arquivo > Exportar > Criar Video")
    print("  3. Selecione Full HD (1080p)")
    print("  4. Usar Intervalos e Narracoes Gravados")
    print("  5. Salvar como .mp4")


if __name__ == "__main__":
    create_presentation()
