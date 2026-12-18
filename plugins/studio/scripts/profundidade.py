#!/usr/bin/env python3
"""Profundidade 2.5D de uma foto ou quadro: mapa de profundidade, foco (fundo desfocado),
recorte da frente e movimento de câmera com parallax, como nos motions "de agência".

Uso:
  python3 profundidade.py <imagem> <pasta-saida> [--modo tudo|mapa|foco|recorte|parallax]
         [--tamanho 1080x1920] [--dur 4] [--fps 30] [--movimento push|lateral|orbita|subida]
         [--forca 1.0] [--desfoque 1.0]

Saída (na pasta):
  profundidade.png  mapa (claro = perto)
  foco.jpg          sujeito nítido, fundo desfocado pela profundidade (efeito lente)
  frente.png        só o que está perto, com transparência (para pôr texto ATRÁS da pessoa)
  fundo.jpg         o fundo com o buraco da frente preenchido
  parallax.mp4      câmera 2.5D (o perto se move mais que o longe), H.264 sem áudio

Modelo: Depth Anything V2 Small (Apache-2.0, onnx-community/depth-anything-v2-small), baixado
uma vez do huggingface.co para ~/.cache/studio-profundidade/model.onnx (99 MB).
Precisa de: pip install onnxruntime opencv-python-headless numpy  e FFmpeg no PATH.
"""
import argparse
import os
import subprocess
import sys
import urllib.request

import numpy as np

try:
    import cv2
except ImportError:
    sys.exit("Falta o OpenCV: pip install opencv-python-headless")
try:
    import onnxruntime as ort
except ImportError:
    sys.exit("Falta o onnxruntime: pip install onnxruntime")

MODELO_URL = "https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx"
CACHE = os.path.expanduser("~/.cache/studio-profundidade")


def modelo():
    caminho = os.path.join(CACHE, "model.onnx")
    if not os.path.exists(caminho) or os.path.getsize(caminho) < 50_000_000:
        os.makedirs(CACHE, exist_ok=True)
        print("baixando o modelo de profundidade (99 MB, uma vez)...", file=sys.stderr)
        tmp = caminho + ".part"
        urllib.request.urlretrieve(MODELO_URL, tmp)
        os.replace(tmp, caminho)
    return ort.InferenceSession(caminho, providers=["CPUExecutionProvider"])


def cobrir(img, w, h):
    """Recorta e escala a imagem para cobrir w x h (como object-fit: cover)."""
    ih, iw = img.shape[:2]
    s = max(w / iw, h / ih)
    nw, nh = int(round(iw * s)), int(round(ih * s))
    img = cv2.resize(img, (nw, nh), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    x, y = (nw - w) // 2, (nh - h) // 2
    return img[y:y + h, x:x + w].copy()


def estimar(sessao, img):
    """Profundidade relativa 0..1 (1 = perto) no tamanho da imagem."""
    h, w = img.shape[:2]
    s = 518 / min(h, w)
    th, tw = max(14, int(round(h * s / 14)) * 14), max(14, int(round(w * s / 14)) * 14)
    x = cv2.resize(cv2.cvtColor(img, cv2.COLOR_BGR2RGB), (tw, th), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255.0
    x = (x - np.array([0.485, 0.456, 0.406], np.float32)) / np.array([0.229, 0.224, 0.225], np.float32)
    x = x.transpose(2, 0, 1)[None]
    d = sessao.run(None, {"pixel_values": x})[0][0]
    d = cv2.resize(d, (w, h), interpolation=cv2.INTER_CUBIC)
    lo, hi = np.percentile(d, 1), np.percentile(d, 99)
    d = np.clip((d - lo) / max(hi - lo, 1e-6), 0, 1).astype(np.float32)
    # bordas do mapa presas às bordas da imagem (filtro guiado barato: bilateral no mapa)
    return cv2.bilateralFilter(d, 9, 0.1, 7)


def suave(a, b, x):
    """0 em a, 1 em b (a pode ser maior que b), curva suave entre os dois."""
    span = b - a if abs(b - a) > 1e-6 else 1e-6
    t = np.clip((x - a) / span, 0, 1)
    return t * t * (3 - 2 * t)


def limiar_frente(d):
    """Limiar de Otsu no mapa: separa o perto (sujeito) do longe."""
    t, _ = cv2.threshold((d * 255).astype(np.uint8), 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    return t / 255.0


def foco(img, d, forca=1.0):
    h, w = img.shape[:2]
    q = cv2.resize(img, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    borrado = cv2.resize(cv2.GaussianBlur(q, (0, 0), 3.5 * forca), (w, h), interpolation=cv2.INTER_LINEAR)
    medio = cv2.resize(cv2.GaussianBlur(q, (0, 0), 1.4 * forca), (w, h), interpolation=cv2.INTER_LINEAR)
    t = limiar_frente(d)
    longe = suave(t - 0.02, t - 0.30, d)[..., None]          # 0 no sujeito, 1 bem longe
    meio = suave(t - 0.02, t - 0.12, d)[..., None]
    out = img.astype(np.float32) * (1 - meio) + medio.astype(np.float32) * meio
    out = out * (1 - longe) + borrado.astype(np.float32) * longe
    return np.clip(out, 0, 255).astype(np.uint8)


def recorte(img, d):
    t = limiar_frente(d)
    alfa = suave(t - 0.03, t + 0.03, d)
    # fica só com o maior pedaço perto (o sujeito) e os que tenham pelo menos 25% do tamanho dele
    n, rot, stats, _ = cv2.connectedComponentsWithStats((alfa > 0.5).astype(np.uint8), 8)
    if n > 2:
        areas = stats[1:, cv2.CC_STAT_AREA]
        manter = np.zeros(n, bool); manter[1:] = areas >= areas.max() * 0.25
        alfa = alfa * cv2.dilate(manter[rot].astype(np.uint8), np.ones((9, 9), np.uint8)).astype(np.float32)
    alfa = cv2.GaussianBlur(alfa, (0, 0), 1.2)
    frente = np.dstack([img, (alfa * 255).astype(np.uint8)])
    h, w = img.shape[:2]
    mascara = (cv2.dilate((alfa > 0.15).astype(np.uint8), np.ones((15, 15), np.uint8)) * 255)
    q = lambda a, i=cv2.INTER_AREA: cv2.resize(a, (w // 4, h // 4), interpolation=i)
    fundo_q = cv2.inpaint(q(img), q(mascara, cv2.INTER_NEAREST), 7, cv2.INPAINT_TELEA)
    fundo = img.copy()
    m = (mascara > 0)[..., None]
    fundo = np.where(m, cv2.resize(fundo_q, (w, h), interpolation=cv2.INTER_CUBIC), fundo)
    return frente, fundo


MARGEM = 1.14  # a câmera anda dentro de uma imagem 14% maior, para as bordas nunca aparecerem


def parallax(base, dd, saida, w, h, dur, fps, movimento, forca):
    """base e dd já cobrindo (w, h) x MARGEM."""
    bh, bw = base.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cx, cy = w / 2, h / 2
    ox, oy = (bw - w) / 2, (bh - h) / 2
    n = int(round(dur * fps))
    proc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(fps),
                             "-i", "-", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p",
                             "-movflags", "+faststart", saida], stdin=subprocess.PIPE)
    # profundidade amostrada na posição de saída (aproximação de 1 passo, boa para deslocamentos pequenos)
    dsaida = dd[int(oy):int(oy) + h, int(ox):int(ox) + w]
    for i in range(n):
        t = i / max(n - 1, 1)
        e = t * t * (3 - 2 * t)                       # ease in-out
        px, py, zoom = 0.0, 0.0, 0.0
        if movimento == "push":
            zoom, py = 0.10 * e, -0.012 * e
        elif movimento == "lateral":
            px, zoom = (e - 0.5) * 0.05, 0.03 * e
        elif movimento == "subida":
            py, zoom = (0.5 - e) * 0.05, 0.04 * e
        else:  # orbita
            ang = e * np.pi
            px, py, zoom = np.cos(ang) * 0.025, np.sin(ang) * 0.012, 0.05 * e
        px, py, zoom = px * forca, py * forca, zoom * forca
        perto = dsaida - 0.5                             # -0.5 longe .. +0.5 perto
        z = 1 + zoom * (0.35 + 1.3 * (dsaida))           # o perto cresce mais
        mx = ox + cx + (xx - cx) / z - px * w * perto
        my = oy + cy + (yy - cy) / z - py * h * perto
        quadro = cv2.remap(base, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        proc.stdin.write(quadro.tobytes())
    proc.stdin.close()
    if proc.wait() != 0:
        sys.exit("o FFmpeg falhou ao gravar o parallax")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("imagem")
    ap.add_argument("saida")
    ap.add_argument("--modo", default="tudo", choices=["tudo", "mapa", "foco", "recorte", "parallax"])
    ap.add_argument("--tamanho", default="1080x1920")
    ap.add_argument("--dur", type=float, default=4.0)
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--movimento", default="push", choices=["push", "lateral", "orbita", "subida"])
    ap.add_argument("--forca", type=float, default=1.0, help="intensidade do movimento do parallax")
    ap.add_argument("--desfoque", type=float, default=1.0, help="intensidade do desfoque do fundo")
    a = ap.parse_args()

    img = cv2.imread(a.imagem, cv2.IMREAD_COLOR)
    if img is None:
        sys.exit(f"não consegui abrir {a.imagem}")
    os.makedirs(a.saida, exist_ok=True)
    w, h = (int(v) for v in a.tamanho.lower().split("x"))
    quadro = cobrir(img, w, h)
    sessao = modelo()
    feito = []
    d = estimar(sessao, quadro) if a.modo != "parallax" else None
    if a.modo in ("tudo", "mapa"):
        cv2.imwrite(os.path.join(a.saida, "profundidade.png"), (d * 255).astype(np.uint8)); feito.append("profundidade.png")
    if a.modo in ("tudo", "foco"):
        cv2.imwrite(os.path.join(a.saida, "foco.jpg"), foco(quadro, d, a.desfoque), [cv2.IMWRITE_JPEG_QUALITY, 93]); feito.append("foco.jpg")
    if a.modo in ("tudo", "recorte"):
        frente, fundo = recorte(quadro, d)
        cv2.imwrite(os.path.join(a.saida, "frente.png"), frente)
        cv2.imwrite(os.path.join(a.saida, "fundo.jpg"), fundo, [cv2.IMWRITE_JPEG_QUALITY, 93]); feito += ["frente.png", "fundo.jpg"]
    if a.modo in ("tudo", "parallax"):
        base = cobrir(img, int(w * MARGEM), int(h * MARGEM))
        db = estimar(sessao, base)
        if a.desfoque > 0:
            base = foco(base, db, a.desfoque * 0.6)   # um pouco de lente deixa o 2.5D mais crível
        parallax(base, db, os.path.join(a.saida, "parallax.mp4"), w, h, a.dur, a.fps, a.movimento, a.forca)
        feito.append("parallax.mp4")
    print("feito:", ", ".join(os.path.join(a.saida, f) for f in feito))


if __name__ == "__main__":
    main()
