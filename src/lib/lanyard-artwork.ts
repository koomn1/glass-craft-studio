import { buildVCard, CONTACT } from "@/lib/contact-card";

export interface LanyardArtwork {
  front: string;
  back: string;
  strap: string;
  cardColor: string;
  strapColor: string;
}

/** Personalized WebP textures built locally from the portfolio's photo, fonts and tokens. */
export async function buildLanyardArtwork(photoUrl: string, copy: {
  name: string; role: string; available: string; scan: string;
}): Promise<LanyardArtwork> {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = photoUrl;
  await Promise.all([image.decode(), document.fonts.ready]);
  const QR = await import("qrcode");
  const styles = getComputedStyle(document.body);
  const token = (name: string) => styles.getPropertyValue(name).trim();
  const paper = token("--badge-surface");
  const depth = token("--badge-depth");
  const ink = token("--badge-ink");
  const accent = token("--badge-foil");
  const highlight = token("--badge-foil-highlight");
  const muted = token("--badge-muted");
  const create = (width: number, height: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    return { canvas, context };
  };
  const { canvas: front, context: f } = create(640, 900);
  const { canvas: back, context: b } = create(640, 900);
  const { canvas: strap, context: s } = create(768, 128);
  const hex = (color: string) => {
    s.fillStyle = color;
    s.fillRect(0, 0, 1, 1);
    const data = s.getImageData(0, 0, 1, 1).data;
    return `#${Array.from(data.slice(0, 3)).map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  };
  const qr = document.createElement("canvas");
  await QR.toCanvas(qr, buildVCard(), {
    width: 380, margin: 4, errorCorrectionLevel: "M",
    color: { dark: hex(token("--badge-qr-ink")), light: hex(token("--badge-qr-paper")) },
  });
  const text = (ctx: CanvasRenderingContext2D, value: string, y: number, size: number, color = ink) => {
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    let fontSize = size;
    ctx.font = `600 ${fontSize}px "YB iOS", sans-serif`;
    while (ctx.measureText(value).width > 552 && fontSize > 16) {
      fontSize -= 1;
      ctx.font = `600 ${fontSize}px "YB iOS", sans-serif`;
    }
    ctx.fillText(value, 320, y);
  };
  const foil = (ctx: CanvasRenderingContext2D) => {
    const gradient = ctx.createLinearGradient(0, 0, 640, 900);
    gradient.addColorStop(0, accent);
    gradient.addColorStop(0.36, highlight);
    gradient.addColorStop(0.6, accent);
    gradient.addColorStop(1, highlight);
    return gradient;
  };
  const frame = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: number, line: number) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.strokeStyle = foil(ctx);
    ctx.lineWidth = line;
    ctx.stroke();
  };
  for (const ctx of [f, b]) {
    const surface = ctx.createLinearGradient(0, 0, 640, 900);
    surface.addColorStop(0, paper);
    surface.addColorStop(1, depth);
    ctx.fillStyle = surface;
    ctx.fillRect(0, 0, 640, 900);
    frame(ctx, 15, 15, 610, 870, 20, 4);
    ctx.globalAlpha = 0.35;
    frame(ctx, 25, 25, 590, 850, 14, 1);
    ctx.globalAlpha = 1;
    ctx.fillStyle = foil(ctx);
    ctx.font = '700 34px "YB iOS", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("YB", 56, 130);
    ctx.textAlign = "right";
    ctx.font = '600 22px "YB iOS", sans-serif';
    ctx.fillText("VIP", 584, 126);
  }
  frame(f, 54, 160, 532, 392, 12, 2);
  f.save();
  f.beginPath();
  f.roundRect(60, 166, 520, 380, 8);
  f.clip();
  const scale = Math.max(520 / image.width, 380 / image.height);
  f.drawImage(image, 320 - image.width * scale / 2, 356 - image.height * scale / 2,
    image.width * scale, image.height * scale);
  f.restore();
  text(f, copy.name, 622, 43);
  text(f, copy.role, 672, 26, muted);
  f.beginPath();
  f.moveTo(248, 716);
  f.lineTo(392, 716);
  f.strokeStyle = foil(f);
  f.lineWidth = 2;
  f.stroke();
  text(f, "VET × AI", 770, 32, accent);
  text(f, copy.available, 822, 23, muted);
  text(b, copy.name, 190, 39);
  text(b, copy.role, 231, 25, muted);
  frame(b, 110, 269, 420, 420, 14, 2);
  b.fillStyle = token("--badge-qr-paper");
  b.beginPath();
  b.roundRect(118, 277, 404, 404, 8);
  b.fill();
  // No decorative overlays touch the modules or the four-module quiet zone.
  b.drawImage(qr, 130, 289, 380, 380);
  text(b, copy.scan, 729, 27, accent);
  text(b, CONTACT.phone, 776, 25);
  text(b, CONTACT.email, 815, 23, muted);
  text(b, new URL(CONTACT.url).host, 850, 22, muted);
  s.fillStyle = paper;
  s.fillRect(0, 0, 768, 128);
  s.fillStyle = accent;
  s.fillRect(0, 7, 768, 2);
  s.fillRect(0, 119, 768, 2);
  s.font = '600 28px "YB iOS", sans-serif';
  s.textAlign = "center";
  s.fillText("YB  ·  YOUSSEF BADAWY  ·  VET × AI", 384, 75);
  return {
    front: front.toDataURL("image/webp", 0.92),
    back: back.toDataURL("image/webp", 1),
    strap: strap.toDataURL("image/webp", 0.92),
    cardColor: hex(paper), strapColor: hex(paper),
  };
}