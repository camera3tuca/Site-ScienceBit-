#!/usr/bin/env python3
"""Generate a clean 16:9 promotional/explainer MP4 video for a ScienceBit article
combining an AI cover visual, real app screenshots, key highlights, and Google Play CTA.
"""

import argparse
import os
import shutil
import subprocess
import tempfile
import textwrap
from PIL import Image, ImageDraw, ImageFilter, ImageFont

WIDTH = 1280
HEIGHT = 720
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def load_font(path: str, size: int) -> ImageFont.FreeTypeFont:
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


def cover_resize(img: Image.Image, target_w: int, target_h: int) -> Image.Image:
    src_w, src_h = img.size
    scale = max(target_w / src_w, target_h / src_h)
    new_w, new_h = int(src_w * scale), int(src_h * scale)
    resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    left = (new_w - target_w) // 2
    top = (new_h - target_h) // 2
    return resized.crop((left, top, left + target_w, top + target_h))


def fit_inside(img: Image.Image, max_w: int, max_h: int) -> Image.Image:
    src_w, src_h = img.size
    scale = min(max_w / src_w, max_h / src_h)
    return img.resize((max(1, int(src_w * scale)), max(1, int(src_h * scale))), Image.Resampling.LANCZOS)


def make_rounded_mask(w: int, h: int, radius: int) -> Image.Image:
    mask = Image.new("L", (w, h), 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle((0, 0, w, h), radius=radius, fill=255)
    return mask


def paste_rounded(canvas: Image.Image, img: Image.Image, pos: tuple[int, int], radius: int, border_color=(56, 189, 248, 120)):
    w, h = img.size
    mask = make_rounded_mask(w, h, radius)
    x, y = pos
    # Drop shadow
    shadow = Image.new("RGBA", (w + 24, h + 24), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(shadow)
    sdraw.rounded_rectangle((12, 12, w + 12, h + 12), radius=radius, fill=(0, 0, 0, 140))
    shadow = shadow.filter(ImageFilter.GaussianBlur(10))
    canvas.alpha_composite(shadow, (x - 12, y - 6))
    # Paste image
    img_rgba = img.convert("RGBA")
    canvas.paste(img_rgba, (x, y), mask)
    # Subtle border
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    odraw = ImageDraw.Draw(overlay)
    odraw.rounded_rectangle((0, 0, w - 1, h - 1), radius=radius, outline=border_color, width=3)
    canvas.alpha_composite(overlay, (x, y))


def make_dark_backdrop(cover_path: str, blur: int = 8, darkness: int = 175) -> Image.Image:
    base = Image.open(cover_path).convert("RGB")
    bg = cover_resize(base, WIDTH, HEIGHT)
    if blur > 0:
        bg = bg.filter(ImageFilter.GaussianBlur(blur))
    canvas = bg.convert("RGBA")
    # Vertical gradient overlay for crisp text legibility
    grad = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(grad)
    for y in range(HEIGHT):
        alpha = min(235, int(darkness + (y / HEIGHT) * 55))
        gdraw.line([(0, y), (WIDTH, y)], fill=(10, 18, 34, alpha))
    canvas.alpha_composite(grad)
    return canvas


def draw_pill(draw: ImageDraw.ImageDraw, x: int, y: int, text: str, font, bg_color, fg_color):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    pad_x, pad_y = 20, 10
    draw.rounded_rectangle((x, y, x + tw + pad_x * 2, y + th + pad_y * 2), radius=24, fill=bg_color)
    draw.text((x + pad_x, y + pad_y - 2), text, font=font, fill=fg_color)
    return tw + pad_x * 2


def draw_wrapped(draw: ImageDraw.ImageDraw, x: int, y: int, text: str, font, fill, max_chars: int, line_gap: int = 12) -> int:
    lines = textwrap.wrap(text, width=max_chars)
    curr_y = y
    for line in lines:
        draw.text((x, curr_y), line, font=font, fill=fill)
        bbox = draw.textbbox((0, 0), line, font=font)
        curr_y += (bbox[3] - bbox[1]) + line_gap
    return curr_y


SCIENCEBIT_LOGO_PATH = "/home/antigravity/camera3tuca/Site-ScienceBit-/public/sciencebit-logo-clean.png"


def paste_sciencebit_logo(canvas: Image.Image, pos: tuple[int, int], max_w: int = 240, max_h: int = 70, alpha_mult: float = 1.0):
    if not os.path.isfile(SCIENCEBIT_LOGO_PATH):
        return
    logo = Image.open(SCIENCEBIT_LOGO_PATH).convert("RGBA")
    src_w, src_h = logo.size
    scale = min(max_w / src_w, max_h / src_h)
    new_w, new_h = max(1, int(src_w * scale)), max(1, int(src_h * scale))
    logo_resized = logo.resize((new_w, new_h), Image.Resampling.LANCZOS)
    if alpha_mult < 1.0:
        r, g, b, a = logo_resized.split()
        a = a.point(lambda p: int(p * alpha_mult))
        logo_resized = Image.merge("RGBA", (r, g, b, a))
    canvas.alpha_composite(logo_resized, pos)


LANG_STRINGS = {
    "pt": {
        "brand_sub": "ScienceBit Computer  •  Google Play",
        "site_footer": "sciencebit.com.br",
        "slide2_heading": "Principais destaques",
        "slide3_heading": "Prático no seu Android",
        "guide_footer": "Guia completo em sciencebit.com.br",
        "cta_sub": "Google Play Store",
        "cta_button": "Baixe agora na Google Play Store",
        "cta_footer": "Leia o artigo completo em sciencebit.com.br",
        "default_highlight": "Disponível para Android na Google Play Store",
    },
    "en": {
        "brand_sub": "ScienceBit Computer  •  Google Play",
        "site_footer": "sciencebit.com.br",
        "slide2_heading": "Key Highlights",
        "slide3_heading": "Built for Android",
        "guide_footer": "Full guide at sciencebit.com.br",
        "cta_sub": "Google Play Store",
        "cta_button": "Download now on Google Play",
        "cta_footer": "Read the full article at sciencebit.com.br",
        "default_highlight": "Available for Android on Google Play",
    },
}


def build_slide_1(
    cover_path: str,
    icon_path: str | None,
    app_name: str,
    category: str,
    title: str,
    lang: str = "pt",
) -> Image.Image:
    strings = LANG_STRINGS.get(lang, LANG_STRINGS["pt"])
    canvas = make_dark_backdrop(cover_path, blur=2, darkness=145)
    draw = ImageDraw.Draw(canvas)

    f_badge = load_font(FONT_BOLD, 22)
    f_app = load_font(FONT_BOLD, 30)
    f_title = load_font(FONT_BOLD, 50)
    f_sub = load_font(FONT_REG, 24)

    # Top brand header
    x_start = 72
    if icon_path and os.path.isfile(icon_path):
        icon = cover_resize(Image.open(icon_path).convert("RGBA"), 78, 78)
        paste_rounded(canvas, icon, (x_start, 64), radius=18, border_color=(255, 255, 255, 90))
        text_x = x_start + 100
    else:
        text_x = x_start

    draw.text((text_x, 70), app_name, font=f_app, fill=(255, 255, 255, 255))
    draw.text((text_x, 110), strings["brand_sub"], font=f_sub, fill=(148, 163, 184, 255))

    # Official ScienceBit Logo in top-right corner
    paste_sciencebit_logo(canvas, (WIDTH - 240 - 72, 60), max_w=240, max_h=65)

    # Category pill + language pill
    pill_w = draw_pill(draw, x_start, 195, category.upper(), f_badge, (16, 185, 129, 235), (255, 255, 255, 255))
    lang_badge = "PT-BR" if lang == "pt" else "ENGLISH"
    draw_pill(draw, x_start + pill_w + 14, 195, lang_badge, f_badge, (30, 41, 59, 230), (186, 230, 253, 255))

    # Main article headline
    draw_wrapped(draw, x_start, 275, title, f_title, (255, 255, 255, 255), max_chars=34, line_gap=16)

    # Bottom accent bar
    draw.rounded_rectangle((x_start, HEIGHT - 82, x_start + 340, HEIGHT - 74), radius=4, fill=(56, 189, 248, 255))
    draw.text((x_start, HEIGHT - 60), strings["site_footer"], font=f_sub, fill=(186, 230, 253, 255))
    return canvas.convert("RGB")


def build_slide_feature(
    cover_path: str,
    screenshot_path: str | None,
    app_name: str,
    heading: str,
    bullets: list[str],
    lang: str = "pt",
) -> Image.Image:
    strings = LANG_STRINGS.get(lang, LANG_STRINGS["pt"])
    canvas = make_dark_backdrop(cover_path, blur=14, darkness=195)
    draw = ImageDraw.Draw(canvas)

    f_tag = load_font(FONT_BOLD, 20)
    f_head = load_font(FONT_BOLD, 42)
    f_bullet = load_font(FONT_REG, 28)
    f_footer = load_font(FONT_BOLD, 22)

    left_x = 72
    draw_pill(draw, left_x, 64, app_name.upper(), f_tag, (37, 99, 235, 230), (255, 255, 255, 255))
    curr_y = draw_wrapped(draw, left_x, 140, heading, f_head, (255, 255, 255, 255), max_chars=24, line_gap=14)
    curr_y += 28

    for b in bullets:
        # Emerald check dot
        draw.ellipse((left_x, curr_y + 10, left_x + 16, curr_y + 26), fill=(16, 185, 129, 255))
        curr_y = draw_wrapped(draw, left_x + 32, curr_y, b, f_bullet, (226, 232, 240, 255), max_chars=34, line_gap=10)
        curr_y += 22

    # Right side: screenshot in sleek frame
    if screenshot_path and os.path.isfile(screenshot_path):
        shot = fit_inside(Image.open(screenshot_path).convert("RGBA"), 430, 560)
        sx = WIDTH - shot.size[0] - 80
        sy = (HEIGHT - shot.size[1]) // 2
        paste_rounded(canvas, shot, (sx, sy), radius=24, border_color=(148, 163, 184, 150))

    draw.text((left_x, HEIGHT - 60), strings["guide_footer"], font=f_footer, fill=(148, 163, 184, 255))
    paste_sciencebit_logo(canvas, (WIDTH - 220 - 72, HEIGHT - 70), max_w=220, max_h=50, alpha_mult=0.85)
    return canvas.convert("RGB")


def build_slide_cta(
    cover_path: str,
    icon_path: str | None,
    app_name: str,
    category: str,
    lang: str = "pt",
) -> Image.Image:
    strings = LANG_STRINGS.get(lang, LANG_STRINGS["pt"])
    canvas = make_dark_backdrop(cover_path, blur=10, darkness=190)
    draw = ImageDraw.Draw(canvas)

    f_title = load_font(FONT_BOLD, 46)
    f_sub = load_font(FONT_REG, 26)
    f_btn = load_font(FONT_BOLD, 28)
    f_url = load_font(FONT_BOLD, 22)

    # ScienceBit brand logo prominent at top center
    paste_sciencebit_logo(canvas, ((WIDTH - 280) // 2, 45), max_w=280, max_h=75)

    center_x = WIDTH // 2
    y = 142
    if icon_path and os.path.isfile(icon_path):
        icon = cover_resize(Image.open(icon_path).convert("RGBA"), 118, 118)
        paste_rounded(canvas, icon, (center_x - 59, y), radius=26, border_color=(255, 255, 255, 120))
        y += 144

    t1 = app_name
    b1 = draw.textbbox((0, 0), t1, font=f_title)
    draw.text((center_x - (b1[2] - b1[0]) // 2, y), t1, font=f_title, fill=(255, 255, 255, 255))
    y += (b1[3] - b1[1]) + 14

    t2 = f"{category}  •  {strings['cta_sub']}"
    b2 = draw.textbbox((0, 0), t2, font=f_sub)
    draw.text((center_x - (b2[2] - b2[0]) // 2, y), t2, font=f_sub, fill=(186, 230, 253, 255))
    y += (b2[3] - b2[1]) + 34

    btn_text = strings["cta_button"]
    bb = draw.textbbox((0, 0), btn_text, font=f_btn)
    bw, bh = bb[2] - bb[0], bb[3] - bb[1]
    pad_x, pad_y = 38, 18
    draw.rounded_rectangle(
        (center_x - bw // 2 - pad_x, y, center_x + bw // 2 + pad_x, y + bh + pad_y * 2),
        radius=18,
        fill=(16, 185, 129, 255),
    )
    draw.text((center_x - bw // 2, y + pad_y - 3), btn_text, font=f_btn, fill=(255, 255, 255, 255))
    y += bh + pad_y * 2 + 28

    t3 = strings["cta_footer"]
    b3 = draw.textbbox((0, 0), t3, font=f_url)
    draw.text((center_x - (b3[2] - b3[0]) // 2, y), t3, font=f_url, fill=(148, 163, 184, 255))
    return canvas.convert("RGB")


def render_mp4_av(slides: list[Image.Image], output_path: str, audio_path: str | None = None) -> None:
    import av

    fps = 25
    fade_dur = 0.5
    fade_frames = int(fade_dur * fps)

    audio_frames = []
    if audio_path and os.path.isfile(audio_path):
        in_audio = av.open(audio_path)
        resampler = av.AudioResampler(format="fltp", layout="stereo", rate=44100)
        for frame in in_audio.decode(audio=0):
            for rf in resampler.resample(frame):
                audio_frames.append(rf)
        in_audio.close()

    if audio_frames:
        total_samples = sum(f.samples for f in audio_frames)
        audio_dur = total_samples / 44100.0
        durations = [
            max(3.5, audio_dur * 0.25),
            max(3.5, audio_dur * 0.28),
            max(3.5, audio_dur * 0.28),
            max(3.0, audio_dur * 0.19),
        ]
        rem = (audio_dur + 0.5) - sum(durations[:-1])
        durations[-1] = max(3.0, rem)
    else:
        durations = [4.5, 5.0, 4.5, 4.0]

    container = av.open(output_path, mode="w", options={"movflags": "+faststart"})
    v_stream = container.add_stream("libx264", rate=fps)
    v_stream.width = WIDTH
    v_stream.height = HEIGHT
    v_stream.pix_fmt = "yuv420p"
    v_stream.options = {"crf": "23", "preset": "veryfast"}

    if audio_frames:
        a_stream = container.add_stream("aac", rate=44100, layout="stereo")
        for af in audio_frames:
            for packet in a_stream.encode(af):
                container.mux(packet)
        for packet in a_stream.encode():
            container.mux(packet)

    for idx, slide in enumerate(slides):
        dur = durations[idx] if idx < len(durations) else 4.0
        hold_frames = int(dur * fps)
        if idx < len(slides) - 1:
            hold_frames -= fade_frames
            next_slide = slides[idx + 1]
        else:
            next_slide = None

        frame = av.VideoFrame.from_image(slide)
        for _ in range(max(1, hold_frames)):
            for packet in v_stream.encode(frame):
                container.mux(packet)

        if next_slide is not None:
            for f in range(fade_frames):
                alpha = (f + 1) / (fade_frames + 1)
                blended = Image.blend(slide, next_slide, alpha)
                b_frame = av.VideoFrame.from_image(blended)
                for packet in v_stream.encode(b_frame):
                    container.mux(packet)

    for packet in v_stream.encode():
        container.mux(packet)
    container.close()


def render_mp4(slides: list[Image.Image], output_path: str, audio_path: str | None = None) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    # Native PyAV renderer supports H.264, AAC narration, crossfade, and faststart without external dependencies
    render_mp4_av(slides, output_path, audio_path=audio_path)


def main() -> None:
    parser = argparse.ArgumentParser(description="Build 16:9 MP4 promo video for an article with logo and narration.")
    parser.add_argument("--cover", required=True, help="Path to cover image")
    parser.add_argument("--app-icon", default="", help="Optional path to app icon")
    parser.add_argument("--screenshots", default="", help="Comma-separated paths to app screenshots")
    parser.add_argument("--app-name", required=True)
    parser.add_argument("--category", required=True)
    parser.add_argument("--title", required=True)
    parser.add_argument(
        "--highlights",
        required=True,
        help="Pipe-separated key highlights (3 to 4 short phrases)",
    )
    parser.add_argument("--lang", choices=["pt", "en"], default="pt", help="Video text and narration language (pt or en)")
    parser.add_argument("--narration-text", default="", help="Text to speak for audio narration via gTTS")
    parser.add_argument("--narration-audio", default="", help="Path to existing MP3/WAV narration")
    parser.add_argument("--output", required=True, help="Output MP4 path")
    args = parser.parse_args()

    strings = LANG_STRINGS.get(args.lang, LANG_STRINGS["pt"])
    shots = [s.strip() for s in args.screenshots.split(",") if s.strip() and os.path.isfile(s.strip())]
    highlights = [h.strip() for h in args.highlights.split("|") if h.strip()]
    if len(highlights) < 2:
        highlights = [args.title, strings["default_highlight"]]

    mid = max(1, (len(highlights) + 1) // 2)
    b_slide2 = highlights[:mid]
    b_slide3 = highlights[mid:] or highlights[-1:]

    slides = [
        build_slide_1(args.cover, args.app_icon or None, args.app_name, args.category, args.title, lang=args.lang),
        build_slide_feature(
            args.cover,
            shots[0] if len(shots) >= 1 else None,
            args.app_name,
            strings["slide2_heading"],
            b_slide2,
            lang=args.lang,
        ),
        build_slide_feature(
            args.cover,
            shots[1] if len(shots) >= 2 else (shots[0] if shots else None),
            args.app_name,
            strings["slide3_heading"],
            b_slide3,
            lang=args.lang,
        ),
        build_slide_cta(args.cover, args.app_icon or None, args.app_name, args.category, lang=args.lang),
    ]

    audio_path = args.narration_audio
    if not audio_path and args.narration_text:
        from gtts import gTTS

        audio_path = os.path.splitext(args.output)[0] + "_narration.mp3"
        tts_lang = "en" if args.lang == "en" else "pt"
        tts_tld = "com" if args.lang == "en" else "com.br"
        tts = gTTS(args.narration_text, lang=tts_lang, tld=tts_tld)
        tts.save(audio_path)

    render_mp4(slides, args.output, audio_path=audio_path)
    size_kb = os.path.getsize(args.output) // 1024
    print(f"Created {args.output} ({size_kb} KB)")


if __name__ == "__main__":
    main()
