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
  const paper = token("--card");
  const ink = token("--foreground");
  const accent = token("--primary");
  const muted = token("--muted-foreground");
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
    width: 360, margin: 3, errorCorrectionLevel: "M",
    color: { dark: hex(ink), light: hex(paper) },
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
  for (const ctx of [f, b]) {
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 640, 900);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 640, 100);
  }
  f.save();
  f.beginPath();
  f.roundRect(90, 135, 460, 370, 24);
  f.clip();
  const scale = Math.max(460 / image.width, 370 / image.height);
  f.drawImage(image, 320 - image.width * scale / 2, 320 - image.height * scale / 2,
    image.width * scale, image.height * scale);
  f.restore();
  text(f, copy.name, 568, 44);
  text(f, copy.role, 614, 27, muted);
  text(f, copy.available, 661, 25, accent);
  f.drawImage(qr, 52, 705, 148, 148);
  f.textAlign = "left";
  f.font = '600 26px "YB iOS", sans-serif';
  f.fillStyle = ink;
  f.fillText("VET × AI", 226, 767);
  f.fillStyle = muted;
  f.font = '500 21px "YB iOS", sans-serif';
  f.fillText(CONTACT.city, 226, 804);
  text(b, copy.name, 183, 42);
  text(b, copy.role, 230, 27, muted);
  b.drawImage(qr, 140, 280, 360, 360);
  text(b, copy.scan, 686, 27, accent);
  text(b, CONTACT.phone, 756, 27);
  text(b, CONTACT.email, 804, 25, muted);
  text(b, new URL(CONTACT.url).host, 851, 23, muted);
  s.fillStyle = accent;
  s.fillRect(0, 0, 768, 128);
  s.fillStyle = token("--primary-foreground");
  s.font = '600 32px "YB iOS", sans-serif';
  s.textAlign = "center";
  s.fillText("YOUSSEF BADAWY  ·  VET × AI", 384, 76);
  return {
    front: front.toDataURL("image/webp", 0.92),
    back: back.toDataURL("image/webp", 0.92),
    strap: strap.toDataURL("image/webp", 0.92),
    cardColor: hex(paper), strapColor: hex(accent),
  };
}