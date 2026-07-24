import { useEffect, useRef, useState, type ReactNode } from "react";

export type GeoPoint = { latitude: number; longitude: number };

const TILE_SIZE = 256;

function lonLatToPixel(point: GeoPoint, zoom: number) {
  const scale = TILE_SIZE * 2 ** zoom;
  const sin = Math.sin((point.latitude * Math.PI) / 180);
  return {
    x: ((point.longitude + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  };
}

export function GeoTileMap({
  center,
  zoom,
  className = "",
  children,
}: {
  center: GeoPoint;
  zoom: number;
  className?: string;
  children: (project: (point: GeoPoint) => { x: number; y: number }) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 900, height: 320 });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const centerPixel = lonLatToPixel(center, zoom);
  const startX = Math.floor((centerPixel.x - size.width / 2) / TILE_SIZE);
  const endX = Math.floor((centerPixel.x + size.width / 2) / TILE_SIZE);
  const startY = Math.floor((centerPixel.y - size.height / 2) / TILE_SIZE);
  const endY = Math.floor((centerPixel.y + size.height / 2) / TILE_SIZE);
  const maxTile = 2 ** zoom;
  const tiles = [];

  for (let x = startX; x <= endX; x += 1) {
    for (let y = startY; y <= endY; y += 1) {
      if (y < 0 || y >= maxTile) continue;
      const wrappedX = ((x % maxTile) + maxTile) % maxTile;
      tiles.push({
        key: `${x}-${y}`,
        x: x * TILE_SIZE - (centerPixel.x - size.width / 2),
        y: y * TILE_SIZE - (centerPixel.y - size.height / 2),
        src: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${y}.png`,
      });
    }
  }

  const project = (point: GeoPoint) => {
    const pixel = lonLatToPixel(point, zoom);
    return {
      x: pixel.x - centerPixel.x + size.width / 2,
      y: pixel.y - centerPixel.y + size.height / 2,
    };
  };

  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden bg-slate-950 ${className}`}>
      {tiles.map((tile) => (
        <img
          key={tile.key}
          src={tile.src}
          alt=""
          draggable={false}
          className="absolute select-none opacity-75 mix-blend-screen"
          style={{ left: tile.x, top: tile.y, width: TILE_SIZE, height: TILE_SIZE }}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950/35 via-transparent to-cyan/10" />
      {children(project)}
      <div className="absolute bottom-1 right-2 text-[9px] text-white/70 bg-slate-950/60 rounded px-1">
        © OpenStreetMap contributors
      </div>
    </div>
  );
}
