/** Turns text, paths and images into point clouds with a fixed number of particles. */
export type Cloud = { x: Float32Array; y: Float32Array; color: string[] };

const SIZE = 520;

export type Source =
  | { kind: "words"; lines: string[] }
  | { kind: "image"; src: string; dropTile?: boolean }
  | { kind: "mark" };

/** Deterministic noise, so the same particle always lands in the same place. */
export const noise = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

async function paint(source: Source, context: CanvasRenderingContext2D) {
  context.clearRect(0, 0, SIZE, SIZE);
  if (source.kind === "image") {
    const image = await loadImage(source.src);
    const scale = (SIZE * .92) / Math.max(image.width, image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    context.drawImage(image, (SIZE - width) / 2, (SIZE - height) / 2, width, height);
  } else if (source.kind === "words") {
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "800 150px system-ui, sans-serif";
    source.lines.forEach((line, index) => {
      context.fillStyle = index === 0 ? "#fff3e8" : "#ffac81";
      context.fillText(line, SIZE / 2, SIZE / 2 + (index - (source.lines.length - 1) / 2) * 160, SIZE * .96);
    });
  } else {
    context.save();
    context.scale(SIZE / 100, SIZE / 100);
    context.translate(-10, -10);
    context.fillStyle = "#fff3e8";
    context.fill(new Path2D("M15 21H25L35 49L48 28L60 49L70 21H80L65 59H56L48 44L39 59H29Z"));
    context.fillStyle = "#ffac81";
    context.fill(new Path2D("M79 51H105V59H77Z"));
    context.restore();
  }
}

export async function sample(source: Source, count: number): Promise<Cloud> {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  await paint(source, context);
  const { data } = context.getImageData(0, 0, SIZE, SIZE);

  const points: { x: number; y: number; color: string }[] = [];
  const step = 3;
  for (let y = 0; y < SIZE; y += step) {
    for (let x = 0; x < SIZE; x += step) {
      const i = (y * SIZE + x) * 4;
      if (data[i + 3] < 120) continue;
      let [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      // Lift very dark pixels so outlines and navy tiles still read on the dark page.
      const light = .299 * r + .587 * g + .114 * b;
      // App icons sit on a dark tile: dropping it leaves only the figure.
      if (source.kind === "image" && source.dropTile && light < 70) continue;
      if (light < 70) [r, g, b] = [r * .5 + 82, g * .5 + 68, b * .5 + 70];
      const q = (v: number) => Math.min(255, Math.round(v / 24) * 24);
      points.push({ x: x / SIZE - .5, y: y / SIZE - .5, color: `rgb(${q(r)},${q(g)},${q(b)})` });
    }
  }
  for (let i = points.length - 1; i > 0; i--) {
    const j = Math.floor(noise(i) * (i + 1));
    [points[i], points[j]] = [points[j], points[i]];
  }

  const cloud: Cloud = { x: new Float32Array(count), y: new Float32Array(count), color: new Array(count) };
  for (let i = 0; i < count; i++) {
    const point = points[i % points.length];
    const jitter = i >= points.length ? .006 : 0;
    cloud.x[i] = point.x + (noise(i * 3) - .5) * jitter;
    cloud.y[i] = point.y + (noise(i * 7) - .5) * jitter;
    cloud.color[i] = point.color;
  }
  return cloud;
}
