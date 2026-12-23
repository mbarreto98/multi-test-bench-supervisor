"""
Gera o video de abertura (16:9, 1080p, ~44 s) do Projeto Integrador a partir das
fotos reais do laboratorio. Saida em ./output/:

  intro_lab_trilha.mp4     -> so trilha + textos (apresentador fala ao vivo)
  intro_lab_narrado.mp4    -> trilha (com ducking) + narracao pt-BR (voz local do Windows)

Requisitos: pip install pillow numpy imageio-ffmpeg
Uso:        python gerar_video.py [--sem-narracao] [--preview]
"""

import math
import os
import subprocess
import sys
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

import imageio_ffmpeg

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "output")
os.makedirs(OUT, exist_ok=True)

PREVIEW = "--preview" in sys.argv
W, H = (960, 540) if PREVIEW else (1920, 1080)
FPS = 30
S = W / 1920  # fator de escala para layout

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FONTS = "C:/Windows/Fonts/"
F_BOLD = FONTS + "seguisb.ttf"   # Segoe UI Semibold
F_REG = FONTS + "segoeui.ttf"
F_LIGHT = FONTS + "segoeuil.ttf"

BLUE = (33, 136, 255)
DARK = (12, 18, 28)
WHITE = (255, 255, 255)
GREY = (190, 198, 210)

# ---------------------------------------------------------------------------
# Storyboard: (arquivo, inicio, fim, crop_inicial, crop_final, legenda do ativo)
# crops = (x, y, largura) em pixels da foto original; altura = largura * 9/16
# ---------------------------------------------------------------------------
XF = 0.6  # duracao do crossfade
SHOTS = [
    # ATO 1 - ecossistema do laboratorio (0 - 14.6 s)
    ("general-lab-view.png",       0.0,  4.2, (0, 0, 1657),    (230, 60, 1250), "Vista geral do laboratório"),
    ("screw-compressor-GA75.jpeg", 3.6,  6.4, (120, 30, 1080), (300, 80, 900),  "Compressor parafuso GA75 VSD"),
    ("compressors.jpeg",           5.8,  8.6, (60, 0, 1180),   (230, 50, 980),  "Compressores de pistão e parafuso"),
    ("conveyor-belt.jpeg",         8.0, 10.8, (0, 50, 1040),   (220, 70, 1040), "Esteira transportadora com carga"),
    ("axial-fan.jpeg",            10.2, 12.8, (300, 0, 960),   (420, 10, 820),  "Ventiladores centrífugos"),
    ("centrifugal-pump.jpeg",     12.2, 15.0, (0, 40, 980),    (40, 110, 820),  "Sistema de bombeamento"),
    # ATO 2 - ensaios e coleta de dados (14.4 - 25.0 s)
    ("bearing-test-benche.jpeg",  14.4, 20.0, (300, 40, 940),  (330, 150, 760), "Bancada de ensaio de mancais e rolamentos"),
    ("ABB-motors.jpeg",           19.4, 25.0, (60, 0, 1160),   (150, 60, 900),  "Motores elétricos em bases de ensaio"),
    # ATO 3 - foco no projeto (24.4 - 44 s)
    ("dynamometer-benche.jpeg",   24.4, 44.0, (0, 0, 1280),    (20, 115, 930),  "Bancada motor de teste + motor freio"),
]
DURATION = 44.0

# Faixas de texto principais: (inicio, fim, kicker, titulo)
LOWER_THIRDS = [
    (0.8, 13.9, "TRACTIAN · CENTRO DE INTELIGÊNCIA ARTIFICIAL", "Laboratório de Pesquisa  |  Ativos Industriais Reais"),
    (15.2, 24.4, "ENSAIOS E COLETA DE DADOS", "Simulação de Falhas  |  Vibração • Ultrassom • Temperatura"),
    (26.0, 38.6, "ONDE NASCE A DEMANDA", "Automação e Controle de Carga em MITs"),
]
END_CARD = (39.2, 44.0)

# Narracao (opcional) - inicio de cada bloco em segundos
NARRATION = [
    (0.4, "Para garantir que a indústria não pare, é preciso entender como as máquinas "
          "se comportam no limite. No Centro de Inteligência Artificial da Tractian, ativos "
          "reais, como compressores, esteiras, bombas e ventiladores, passam por ensaios contínuos."),
    (14.6, "Esses testes geram dados precisos de vibração, ultrassom, temperatura e consumo elétrico, "
           "treinando sistemas inteligentes para prever falhas muito antes de uma quebra."),
    (25.0, "E é nesse ambiente de alta tecnologia, especificamente na bancada de ensaios com motores de "
           "indução trifásica acoplados, que nasce o desafio do nosso projeto: transformar a aplicação "
           "manual de carga em um sistema automatizado, seguro e repetível."),
]


# ---------------------------------------------------------------------------
# Utilidades
# ---------------------------------------------------------------------------
def ease(t):
    t = min(max(t, 0.0), 1.0)
    return t * t * (3 - 2 * t)


def font(path, size):
    return ImageFont.truetype(path, max(8, int(size * S)))


def grade(img):
    """Correcao sutil: contraste, nitidez, leve saturacao e tom frio."""
    img = img.convert("RGB")
    img = ImageEnhance.Contrast(img).enhance(1.10)
    img = ImageEnhance.Color(img).enhance(1.06)
    img = ImageEnhance.Brightness(img).enhance(1.03)
    img = img.filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))
    a = np.asarray(img).astype(np.float32)
    a[..., 2] *= 1.02          # leve tom azulado (identidade "industrial")
    a[..., 0] *= 0.99
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def make_vignette():
    y, x = np.mgrid[0:H, 0:W]
    d = np.sqrt(((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2)
    v = 1 - 0.28 * np.clip((d - 0.55) / 0.9, 0, 1) ** 1.6
    return v[..., None].astype(np.float32)


VIGNETTE = make_vignette()


def render_shot(img, t0, t1, c0, c1, t):
    p = ease((t - t0) / (t1 - t0))
    x = c0[0] + (c1[0] - c0[0]) * p
    y = c0[1] + (c1[1] - c0[1]) * p
    w = c0[2] + (c1[2] - c0[2]) * p
    h = w * 9 / 16
    iw, ih = img.size
    x = min(max(x, 0), iw - w)
    y = min(max(y, 0), ih - h)
    return img.resize((W, H), Image.BICUBIC, box=(x, y, x + w, y + h))


# ---------------------------------------------------------------------------
# Camadas de texto (pre-renderizadas em RGBA)
# ---------------------------------------------------------------------------
def lower_third_layer(kicker, title):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    fk, ft = font(F_BOLD, 26), font(F_BOLD, 50)
    pad = int(36 * S)
    tw = max(d.textlength(title, font=ft), d.textlength(kicker, font=fk))
    bw, bh = int(tw + 2 * pad + 14 * S), int(150 * S)
    bx, by = int(80 * S), H - bh - int(80 * S)
    d.rectangle([bx, by, bx + bw, by + bh], fill=(*DARK, 185))
    d.rectangle([bx, by, bx + int(8 * S), by + bh], fill=(*BLUE, 255))
    tx = bx + int(8 * S) + pad
    d.text((tx, by + int(26 * S)), kicker, font=fk, fill=(*BLUE, 255))
    d.text((tx, by + int(62 * S)), title, font=ft, fill=(*WHITE, 255))
    return layer


def caption_layer(text):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f = font(F_REG, 24)
    pad = int(16 * S)
    tw = d.textlength(text, font=f)
    x1, y0 = W - int(80 * S), int(70 * S)
    x0 = int(x1 - tw - 2 * pad - 18 * S)
    d.rectangle([x0, y0, x1, y0 + int(48 * S)], fill=(*DARK, 150))
    d.ellipse([x0 + pad, y0 + int(19 * S), x0 + pad + int(10 * S), y0 + int(29 * S)], fill=(*BLUE, 255))
    d.text((x0 + pad + int(20 * S), y0 + int(9 * S)), text, font=f, fill=(*GREY, 255))
    return layer


def end_card_layer():
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rectangle([0, 0, W, H], fill=(*DARK, 175))
    f1, f2, f3 = font(F_BOLD, 26), font(F_BOLD, 64), font(F_LIGHT, 34)
    lines = [
        (f1, "PROJETO INTEGRADOR DE ENGENHARIA", BLUE),
        (f2, "Sistema de Controle e Automação de Carga", WHITE),
        (f2, "para Motores de Indução Trifásica", WHITE),
    ]
    y = H / 2 - 150 * S
    for f, txt, col in lines:
        tw = d.textlength(txt, font=f)
        d.text(((W - tw) / 2, y), txt, font=f, fill=(*col, 255))
        y += (60 if f is f1 else 84) * S
    lw = 120 * S
    d.rectangle([W / 2 - lw / 2, y + 22 * S, W / 2 + lw / 2, y + 27 * S], fill=(*BLUE, 255))
    return layer


def to_np(layer):
    x0, y0, x1, y1 = layer.getbbox()
    a = np.asarray(layer.crop((x0, y0, x1, y1))).astype(np.float32)
    return (x0, y0, a[..., :3], a[..., 3:] / 255.0)


def comp(frame, ov, a, dx=0):
    if a <= 0:
        return
    x0, y0, c, al = ov
    x0 += dx
    h, w = c.shape[:2]
    cx0 = max(0, -x0)
    reg = frame[y0:y0 + h, x0 + cx0:x0 + w]
    aa = al[:, cx0:] * a
    reg[:] = reg * (1 - aa) + c[:, cx0:] * aa


def with_alpha(layer, a):
    if a >= 0.999:
        return layer
    out = layer.copy()
    out.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
    return out


def fade_window(t, t0, t1, fin=0.6, fout=0.6):
    if t < t0 or t > t1:
        return 0.0
    return ease((t - t0) / fin) * ease((t1 - t) / fout)


# ---------------------------------------------------------------------------
# Video
# ---------------------------------------------------------------------------
def render_video(path_silent):
    imgs = {f: grade(Image.open(os.path.join(HERE, f))) for f, *_ in SHOTS}
    lts = [(t0, t1, to_np(lower_third_layer(k, ti))) for t0, t1, k, ti in LOWER_THIRDS]
    caps = [(s[1], s[2], to_np(caption_layer(s[5]))) for s in SHOTS]
    endl = to_np(end_card_layer())

    cmd = [FFMPEG, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", path_silent]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

    n = int(DURATION * FPS)
    for i in range(n):
        t = i / FPS
        frame = None
        for f, t0, t1, c0, c1, _ in SHOTS:
            if t0 <= t < t1:
                fr = np.asarray(render_shot(imgs[f], t0, t1, c0, c1, t)).astype(np.float32)
                a = min(1.0, (t - t0) / XF) if t0 > 0 else 1.0
                frame = fr if frame is None else frame * (1 - a) + fr * a
        frame = frame * VIGNETTE
        # fade in do preto / fade out final
        frame *= ease(t / 0.8) * ease((DURATION - t) / 1.0)

        for t0, t1, ov in caps:
            a = fade_window(t, t0 + 0.5, t1 - 0.2, 0.4, 0.4) * 0.95
            if t0 >= SHOTS[-1][1]:
                a = fade_window(t, t0 + 0.8, END_CARD[0], 0.5, 0.5)
            comp(frame, ov, a)
        for t0, t1, ov in lts:
            a = fade_window(t, t0, t1, 0.7, 0.6)
            comp(frame, ov, a, int((1 - a) * -40 * S))
        comp(frame, endl, fade_window(t, END_CARD[0], END_CARD[1] + 1, 1.0, 0.01))
        img = Image.fromarray(np.clip(frame, 0, 255).astype(np.uint8))

        proc.stdin.write(img.convert("RGB").tobytes())
        if i % 150 == 0:
            print(f"  frame {i}/{n}")
    proc.stdin.close()
    proc.wait()


# ---------------------------------------------------------------------------
# Trilha sonora sintetizada (instrumental tech/corporativa, sem direitos autorais)
# ---------------------------------------------------------------------------
SR = 48000


def note(n):  # n = numero MIDI
    return 440.0 * 2 ** ((n - 69) / 12)


def env_adsr(length, a, r):
    e = np.ones(length)
    na, nr = min(int(a * SR), length // 2), min(int(r * SR), length // 2)
    e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def render_music():
    n = int(DURATION * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    bpm = 100
    beat = 60 / bpm
    bar = 4 * beat
    # Progressao Am - F - C - G (vi-IV-I-V em C), 1 compasso cada
    chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
    bass = [45, 41, 48, 43]

    def intensity(tt):  # arco dramatico por ato
        if tt < 14.4:
            return 0.55
        if tt < 24.4:
            return 0.8
        return 1.0

    # --- pad (seno + harmonicos suaves, desafinado em estereo)
    nbars = int(DURATION / bar) + 1
    for b in range(nbars):
        s0 = int(b * bar * SR)
        s1 = min(n, int((b + 1) * bar * SR) + int(0.4 * SR))
        if s0 >= n:
            break
        tt = np.arange(s1 - s0) / SR
        e = env_adsr(s1 - s0, 0.8, 0.9)
        ch = chords[b % 4]
        for k, m in enumerate(ch + [ch[0] + 12]):
            f = note(m)
            for side, det in ((0, -0.15), (1, 0.15)):
                w = (np.sin(2 * np.pi * (f + det) * tt) + 0.25 * np.sin(2 * np.pi * 2 * (f + det) * tt)
                     + 0.08 * np.sin(2 * np.pi * 3 * (f + det) * tt))
                out[s0:s1, side] += 0.045 * w * e
        # baixo
        fb = note(bass[b % 4])
        wb = np.sin(2 * np.pi * fb * tt) + 0.3 * np.sin(2 * np.pi * 2 * fb * tt)
        eb = env_adsr(s1 - s0, 0.05, 0.6)
        lvl = 0.05 if b * bar < 14.4 else 0.09
        out[s0:s1] += (lvl * wb * eb)[:, None]

    # --- arpejo (plucks em semicolcheias)
    step = beat / 4
    pattern = [0, 1, 2, 3, 2, 1, 2, 3]
    nsteps = int(DURATION / step)
    for k in range(nsteps):
        st = k * step
        if st > DURATION - 2.5:
            break
        b = int(st / bar)
        ch = chords[b % 4]
        notes = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[0] + 24]
        f = note(notes[pattern[k % 8]])
        s0 = int(st * SR)
        L = int(0.35 * SR)
        s1 = min(n, s0 + L)
        tt = np.arange(s1 - s0) / SR
        e = np.exp(-tt * 14)
        w = (np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(2 * np.pi * 2 * f * tt)) * e
        amp = 0.05 * intensity(st) * (1.0 if k % 4 == 0 else 0.7)
        pan = 0.5 + 0.3 * math.sin(k * 0.7)
        out[s0:s1, 0] += amp * w * (1 - pan)
        out[s0:s1, 1] += amp * w * pan

    # --- pulso (kick suave) e hi-hat, entram no ato 2
    nbeats = int(DURATION / beat)
    rng = np.random.default_rng(7)
    for k in range(nbeats):
        st = k * beat
        if st < 12.0 or st > DURATION - 3.0:
            continue
        s0 = int(st * SR)
        L = int(0.25 * SR)
        tt = np.arange(L) / SR
        f = 50 + 70 * np.exp(-tt * 30)
        kick = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 12)
        amp = 0.16 if st >= 24.4 else 0.11
        out[s0:s0 + L] += (amp * kick)[:, None]
    for k in range(nbeats * 2):
        st = k * beat / 2 + beat / 4
        if st < 14.4 or st > DURATION - 3.0:
            continue
        s0 = int(st * SR)
        L = int(0.05 * SR)
        hh = rng.standard_normal(L) * np.exp(-np.arange(L) / SR * 90)
        hh = np.diff(hh, prepend=0)  # passa-altas grosseiro
        amp = 0.018 if st < 24.4 else 0.026
        out[s0:s0 + L, 0] += amp * hh * 0.8
        out[s0:s0 + L, 1] += amp * hh

    # --- acorde final de resolucao (Am add9) no end card
    s0 = int(39.2 * SR)
    tt = np.arange(n - s0) / SR
    e = np.minimum(tt / 0.6, 1) * np.exp(-tt * 0.35)
    for m in [45, 57, 64, 69, 71, 76]:
        out[s0:, 0] += 0.035 * np.sin(2 * np.pi * (note(m) - 0.2) * tt) * e
        out[s0:, 1] += 0.035 * np.sin(2 * np.pi * (note(m) + 0.2) * tt) * e

    # reverb simples (delays multiplos com realimentacao)
    wet = np.zeros_like(out)
    for dly, g in ((0.031, 0.35), (0.047, 0.3), (0.073, 0.25), (0.113, 0.2), (0.167, 0.15), (0.241, 0.1)):
        d = int(dly * SR)
        wet[d:, 0] += g * out[:-d, 1]
        wet[d:, 1] += g * out[:-d, 0]
    out = out + 0.5 * wet

    # fade in/out
    fade = np.minimum(t / 1.5, 1) * np.minimum((DURATION - t) / 2.0, 1)
    out *= fade[:, None]
    out = np.tanh(out * 1.4) / np.tanh(1.4)
    out *= 0.6 / np.max(np.abs(out))
    return out


def write_wav(path, data, sr=SR):
    d = np.clip(data, -1, 1)
    pcm = (d * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(pcm.shape[1] if pcm.ndim > 1 else 1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def read_wav_mono(path):
    with wave.open(path, "rb") as w:
        sr, ch, sw = w.getframerate(), w.getnchannels(), w.getsampwidth()
        raw = w.readframes(w.getnframes())
    a = np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768
    if ch > 1:
        a = a.reshape(-1, ch).mean(axis=1)
    if sr != SR:  # reamostragem linear
        x = np.arange(len(a)) / sr
        a = np.interp(np.arange(int(len(a) * SR / sr)) / SR, x, a)
    return a


# ---------------------------------------------------------------------------
# Narracao via SAPI (voz "Microsoft Maria" pt-BR, local, sem servicos externos)
# ---------------------------------------------------------------------------
def tts(text, path, rate=1):
    txt_path = path + ".txt"
    with open(txt_path, "w", encoding="utf-8") as f:
        f.write(text)
    ps = (
        "Add-Type -AssemblyName System.Speech;"
        "$s=New-Object System.Speech.Synthesis.SpeechSynthesizer;"
        "$s.SelectVoice('Microsoft Maria Desktop');"
        f"$s.Rate={rate};"
        f"$s.SetOutputToWaveFile('{path}');"
        f"$s.Speak([IO.File]::ReadAllText('{txt_path}',[Text.Encoding]::UTF8));"
        "$s.Dispose()"
    )
    subprocess.run(["powershell", "-NoProfile", "-Command", ps], check=True)
    os.remove(txt_path)


def build_narration(music):
    n = len(music)
    voice = np.zeros(n)
    tmp = os.path.join(OUT, "_tmp")
    os.makedirs(tmp, exist_ok=True)
    limits = [14.4, 24.8, 39.0]
    prev_end = 0.0
    for k, (st, text) in enumerate(NARRATION):
        p = os.path.join(tmp, f"n{k}.wav")
        for rate in (1, 2, 3, 4):
            tts(text, p, rate)
            a = read_wav_mono(p)
            # remove silencio inicial/final
            idx = np.where(np.abs(a) > 0.01)[0]
            a = a[idx[0]:idx[-1] + 1]
            if st + len(a) / SR <= limits[k]:
                break
        st = max(st, prev_end + 0.35)  # nunca sobrepor o bloco anterior
        prev_end = st + len(a) / SR
        print(f"  bloco {k + 1}: {len(a) / SR:.1f}s (rate {rate}) -> termina em {st + len(a) / SR:.1f}s")
        s0 = int(st * SR)
        L = min(len(a), n - s0)
        voice[s0:s0 + L] += a[:L]
    voice *= 0.85 / np.max(np.abs(voice))
    # ducking da trilha quando ha voz
    env = np.abs(voice)
    win = int(0.3 * SR)
    env = np.convolve(env, np.ones(win) / win, mode="same")
    duck = 1 - 0.6 * np.clip(env / 0.05, 0, 1)
    mix = music * duck[:, None] + voice[:, None] * 0.9
    mix *= 0.92 / np.max(np.abs(mix))
    return mix


def mux(video, audio, out):
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", video, "-i", audio,
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
                    "-movflags", "+faststart", out], check=True)


def main():
    silent = os.path.join(OUT, "_video_sem_audio.mp4")
    print("Renderizando video...")
    render_video(silent)
    print("Sintetizando trilha...")
    music = render_music()
    wav_m = os.path.join(OUT, "_trilha.wav")
    write_wav(wav_m, music)
    suffix = "_preview" if PREVIEW else ""
    mux(silent, wav_m, os.path.join(OUT, f"intro_lab_trilha{suffix}.mp4"))
    if "--sem-narracao" not in sys.argv:
        print("Gerando narracao...")
        mix = build_narration(music)
        wav_n = os.path.join(OUT, "_narrado.wav")
        write_wav(wav_n, mix)
        mux(silent, wav_n, os.path.join(OUT, f"intro_lab_narrado{suffix}.mp4"))
        os.remove(wav_n)
    os.remove(silent)
    os.remove(wav_m)
    print("Pronto ->", OUT)


if __name__ == "__main__":
    main()
