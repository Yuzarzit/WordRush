#!/usr/bin/env python3
"""Genera lo que el juego necesita a partir de las fuentes:
   1) data/dict-en.js y data/dict-es.js desde tools/dictionaries/*.txt
   2) icons/icon-192.png e icon-512.png
   3) dist/WordRush-archivo-unico.html (todo el juego en UN solo archivo, se abre con doble clic)
Uso (desde la carpeta del proyecto):  python tools/build.py"""
import json, pathlib, re, unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "dictionaries"
# idioma: (archivos "base", archivos "extra"). Las palabras base también las usan los rivales.
# Para añadir palabras: pon tu .txt en tools/dictionaries/, añádelo aquí y vuelve a ejecutar este script.
SOURCES = {"en": (["en.txt"], ["en_cmu_extra.txt"]), "es": (["es.txt", "es_extra_curated.txt"], [])}


def norm(s):  # igual que words.js: minúsculas, sin acentos, la ñ se conserva
    s = s.strip().lower().split("/")[0].replace("ñ", "\x01")
    s = "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c))
    return s.replace("\x01", "ñ")


def read(files):
    out = set()
    for f in files:
        for line in (SRC / f).read_text(encoding="utf-8-sig", errors="ignore").splitlines():
            w = norm(line)
            if 3 <= len(w) <= 40 and re.fullmatch(r"[a-zñ]+", w):
                out.add(w)
    return out


def dictionaries():
    for lang, (base_files, extra_files) in SOURCES.items():
        base = read(base_files)
        extra = read(extra_files) - base
        text = "\n".join(sorted(base)) + "|" + "\n".join(sorted(extra))
        (ROOT / "data" / f"dict-{lang}.js").write_text(
            f"/* GENERADO por tools/build.py: no editar a mano. */\nWR.DICT.{lang}={json.dumps(text, ensure_ascii=False)};\n",
            encoding="utf-8")
        print(f"{lang}: {len(base) + len(extra)} palabras ({len(base)} base)")


def icons():
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        print("Pillow no está instalado: se omiten los iconos (pip install pillow)")
        return
    (ROOT / "icons").mkdir(exist_ok=True)
    for size in (192, 512):
        im = Image.new("RGB", (size, size), "#0b0620")
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((size * .08, size * .08, size * .92, size * .92), radius=size * .2, outline="#00f0ff", width=max(4, size // 40))
        try:
            font = ImageFont.load_default(size=int(size * .42))
        except TypeError:
            font = ImageFont.load_default()
        d.text((size / 2, size / 2), "WR", font=font, fill="#ff2bd6", anchor="mm")
        im.save(ROOT / "icons" / f"icon-{size}.png")


def single_file():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: "<style>" + (ROOT / m[1]).read_text(encoding="utf-8") + "</style>", html)
    html = re.sub(r'<script src="([^"]+)"></script>', lambda m: "<script>" + (ROOT / m[1]).read_text(encoding="utf-8") + "</script>", html)
    (ROOT / "dist").mkdir(exist_ok=True)
    (ROOT / "dist" / "WordRush-archivo-unico.html").write_text(html, encoding="utf-8")
    print("dist/WordRush-archivo-unico.html listo")


if __name__ == "__main__":
    dictionaries(); icons(); single_file()
