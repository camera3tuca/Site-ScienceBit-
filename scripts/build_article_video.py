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


def build_slide_1(cover_path: str, icon_path: str | None, app_name: str, category: str, title: str) -> Image.Image:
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
    draw.text((text_x, 110), "ScienceBit Computer  •  Google Play", font=f_sub, fill=(148, 163, 184, 255))

    # Category pill
    draw_pill(draw, x_start, 195, category.upper(), f_badge, (16, 185, 129, 235), (255, 255, 255, 255))

    # Main article headline
    draw_wrapped(draw, x_start, 275, title, f_title, (255, 255, 255, 255), max_chars=34, line_gap=16)

    # Bottom accent bar
    draw.rounded_rectangle((x_start, HEIGHT - 82, x_start + 340, HEIGHT - 74), radius=4, fill=(56, 189, 248, 255))
    draw.text((x_start, HEIGHT - 60), "sciencebit.com.br", font=f_sub, fill=(186, 230, 253, 255))
    return canvas.convert("RGB")


def build_slide_feature(
    cover_path: str,
    screenshot_path: str | None,
    app_name: str,
    heading: str,
    bullets: list[str],
) -> Image.Image:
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

    draw.text((left_x, HEIGHT - 60), "Guia completo em sciencebit.com.br", font=f_footer, fill=(148, 163, 184, 255))
    return canvas.convert("RGB")


def build_slide_cta(cover_path: str, icon_path: str | None, app_name: str, category: str) -> Image.Image:
    canvas = make_dark_backdrop(cover_path, blur=10, darkness=190)
    draw = ImageDraw.Draw(canvas)

    f_title = load_font(FONT_BOLD, 48)
    f_sub = load_font(FONT_REG, 28)
    f_btn = load_font(FONT_BOLD, 30)
    f_url = load_font(FONT_BOLD, 24)

    center_x = WIDTH // 2
    y = 110
    if icon_path and os.path.isfile(icon_path):
        icon = cover_resize(Image.open(icon_path).convert("RGBA"), 136, 136)
        paste_rounded(canvas, icon, (center_x - 68, y), radius=30, border_color=(255, 255, 255, 120))
        y += 168

    t1 = app_name
    b1 = draw.textbbox((0, 0), t1, font=f_title)
    draw.text((center_x - (b1[2] - b1[0]) // 2, y), t1, font=f_title, fill=(255, 255, 255, 255))
    y += (b1[3] - b1[1]) + 18

    t2 = f"{category}  •  ScienceBit Computer"
    b2 = draw.textbbox((0, 0), t2, font=f_sub)
    draw.text((center_x - (b2[2] - b2[0]) // 2, y), t2, font=f_sub, fill=(186, 230, 253, 255))
    y += (b2[3] - b2[1]) + 46

    btn_text = "Baixe agora na Google Play Store"
    bb = draw.textbbox((0, 0), btn_text, font=f_btn)
    bw, bh = bb[2] - bb[0], bb[3] - bb[1]
    pad_x, pad_y = 42, 22
    draw.rounded_rectangle(
        (center_x - bw // 2 - pad_x, y, center_x + bw // 2 + pad_x, y + bh + pad_y * 2),
        radius=20,
        fill=(16, 185, 129, 255),
    )
    draw.text((center_x - bw // 2, y + pad_y - 3), btn_text, font=f_btn, fill=(255, 255, 255, 255))
    y += bh + pad_y * 2 + 34

    t3 = "Leia o artigo completo em sciencebit.com.br"
    b3 = draw.textbbox((0, 0), t3, font=f_url)
    draw.text((center_x - (b3[2] - b3[0]) // 2, y), t3, font=f_url, fill=(148, 163, 184, 255))
    return canvas.convert("RGB")


def render_mp4_av(slides: list[Image.Image], output_path: str) -> None:
    import av

    fps = 25
    durations = [4.5, 5.0, 4.5, 4.0]
    fade_dur = 0.5
    fade_frames = int(fade_dur * fps)

    container = av.open(output_path, mode="w")
    stream = container.add_stream("libx264", rate=fps)
    stream.width = WIDTH
    stream.height = HEIGHT
    stream.pix_fmt = "yuv420p"
    stream.options = {"crf": "23", "preset": "veryfast"}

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
            for packet in stream.encode(frame):
                container.mux(packet)

        if next_slide is not None:
            for f in range(fade_frames):
                alpha = (f + 1) / (fade_frames + 1)
                blended = Image.blend(slide, next_slide, alpha)
                b_frame = av.VideoFrame.from_image(blended)
                for packet in stream.encode(b_frame):
                    container.mux(packet)

    for packet in stream.encode():
        container.mux(packet)
    container.close()


def render_mp4(slides: list[Image.Image], output_path: str) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    if not shutil.which("ffmpeg"):
        render_mp4_av(slides, output_path)
        return

    with tempfile.TemporaryDirectory() as tmpdir:
        clip_paths = []
        durations = [4.5, 5.0, 4.5, 4.0]
        for idx, slide in enumerate(slides):
            img_path = os.path.join(tmpdir, f"slide_{idx}.png")
            clip_path = os.path.join(tmpdir, f"clip_{idx}.mp4")
            slide.save(img_path, "PNG")
            dur = durations[idx]
            frames = int(dur * 25)
            # Subtle smooth zoom-in motion on each slide
            vf = (
                f"scale=1440:810,zoompan=z='min(zoom+0.0006,1.08)':"
                f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
                f"d={frames}:s={WIDTH}x{HEIGHT}:fps=25,format=yuv420p"
            )
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-loglevel",
                    "error",
                    "-loop",
                    "1",
                    "-i",
                    img_path,
                    "-vf",
                    vf,
                    "-t",
                    str(dur),
                    "-c:v",
                    "libx264",
                    "-preset",
                    "medium",
                    "-crf",
                    "22",
                    "-pix_fmt",
                    "yuv420p",
                    clip_path,
                ],
                check=True,
            )
            clip_paths.append(clip_path)

        # Crossfade all 4 clips smoothly
        fade = 0.5
        d0, d1, d2, _d3 = durations
        o1 = d0 - fade
        o2 = o1 + d1 - fade
        o3 = o2 + d2 - fade
        filter_complex = (
            f"[0:v][1:v]xfade=transition=fade:duration={fade}:offset={o1}[v01];"
            f"[v01][2:v]xfade=transition=fade:duration={fade}:offset={o2}[v012];"
            f"[v012][3:v]xfade=transition=fade:duration={fade}:offset={o3},format=yuv420p[vout]"
        )

        cmd = ["ffmpeg", "-y", "-loglevel", "error"]
        for c in clip_paths:
            cmd.extend(["-i", c])
        cmd.extend(
            [
                "-filter_complex",
                filter_complex,
                "-map",
                "[vout]",
                "-c:v",
                "libx264",
                "-preset",
                "medium",
                "-crf",
                "23",
                "-movflags",
                "+faststart",
                "-an",
                output_path,
            ]
        )
        subprocess.run(cmd, check=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Build 16:9 MP4 promo video for an article.")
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
    parser.add_argument("--output", required=True, help="Output MP4 path")
    args = parser.parse_args()

    shots = [s.strip() for s in args.screenshots.split(",") if s.strip() and os.path.isfile(s.strip())]
    highlights = [h.strip() for h in args.highlights.split("|") if h.strip()]
    if len(highlights) < 2:
        highlights = [args.title, f"Disponível para Android na Google Play Store"]

    mid = max(1, (len(highlights) + 1) // 2)
    b_slide2 = highlights[:mid]
    b_slide3 = highlights[mid:] or highlights[-1:]

    slides = [
        build_slide_1(args.cover, args.app_icon or None, args.app_name, args.category, args.title),
        build_slide_feature(
            args.cover,
            shots[0] if len(shots) >= 1 else None,
            args.app_name,
            "Principais destaques",
            b_slide2,
        ),
        build_slide_feature(
            args.cover,
            shots[1] if len(shots) >= 2 else (shots[0] if shots else None),
            args.app_name,
            "Prático no seu Android",
            b_slide3,
        ),
        build_slide_cta(args.cover, args.app_icon or None, args.app_name, args.category),
    ]

    render_mp4(slides, args.output)
    size_kb = os.path.getsize(args.output) // 1024
    print(f"Created {args.output} ({size_kb} KB)")


if __name__ == "__main__":
    main()
