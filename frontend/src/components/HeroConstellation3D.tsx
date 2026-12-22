import { useEffect, useRef } from "react";

interface Node3D {
  x: number;
  y: number;
  z: number;
  label: string;
  accent?: boolean;
  radius: number;
}

const RAW_NODES: Node3D[] = [
  { x: 0, y: 0, z: 0, label: "AST", accent: true, radius: 13 },
  { x: 1.0, y: 0.42, z: 0.55, label: "SOLID", radius: 7.5 },
  { x: -1.05, y: 0.35, z: 0.45, label: "SoC", radius: 7 },
  { x: 0.25, y: -1.02, z: 0.65, label: "LCOM4", radius: 7 },
  { x: -0.35, y: 1.05, z: -0.45, label: "DIP", radius: 6.5 },
  { x: 0.92, y: -0.52, z: -0.78, label: "Coupling", radius: 6.5 },
  { x: -0.92, y: -0.64, z: -0.68, label: "Patterns", radius: 6.5 },
  { x: 0.58, y: 0.92, z: -0.62, label: "CC", radius: 6 },
  { x: -0.62, y: -0.22, z: 1.05, label: "RF", accent: true, radius: 9 },
  { x: 0.68, y: -0.18, z: 0.96, label: "DT", radius: 7.5 },
  { x: 0.05, y: 0.78, z: 0.92, label: "LR", radius: 7.5 },
  { x: -0.1, y: -0.78, z: -1.02, label: "SRP", radius: 6.5 },
];

const EDGES: Array<[number, number]> = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [0, 9], [0, 10], [0, 11],
  [1, 9], [1, 7], [1, 5],
  [2, 8], [2, 4], [2, 6],
  [3, 8], [3, 9], [3, 5], [3, 6],
  [4, 7], [4, 10],
  [8, 9], [9, 10], [10, 8],
  [5, 11], [6, 11],
];

export function HeroConstellation3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = 360;
    let height = 300;
    let rotY = 0.4;
    let rotX = 0.22;
    let targetVelY = 0.0042;
    let targetVelX = 0.0012;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(240, rect.width);
      height = Math.max(220, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        rotY += dx * 0.008;
        rotX += dy * 0.008;
        lastX = e.clientX;
        lastY = e.clientY;
      } else {
        const rect = canvas.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        targetVelY = 0.0035 + nx * 0.006;
        targetVelX = 0.0008 + ny * 0.004;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    const render = () => {
      if (!dragging) {
        rotY += targetVelY;
        rotX += targetVelX * 0.35;
      }

      ctx.clearRect(0, 0, width, height);

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const scale = Math.min(width, height) * 0.32;
      const fov = 3.2;
      const cx = width / 2;
      const cy = height / 2;

      const projected = RAW_NODES.map((n, index) => {
        const x1 = n.x * cosY - n.z * sinY;
        const z1 = n.x * sinY + n.z * cosY;
        const y2 = n.y * cosX - z1 * sinX;
        const z2 = n.y * sinX + z1 * cosX;
        const perspective = fov / (fov + z2 + 1.4);
        return {
          index,
          px: cx + x1 * scale * perspective,
          py: cy + y2 * scale * perspective,
          z: z2,
          perspective,
          node: n,
        };
      });

      // Subtle wireframe sphere rings
      ctx.save();
      ctx.strokeStyle = "rgba(84, 51, 235, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, scale * 1.12, scale * 0.42, rotX * 0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, scale * 0.46, scale * 1.12, rotY * 0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Depth-aware edges
      for (const [a, b] of EDGES) {
        const p1 = projected[a];
        const p2 = projected[b];
        const avgZ = (p1.z + p2.z) * 0.5;
        const alpha = Math.max(0.08, Math.min(0.42, 0.28 - avgZ * 0.12));
        const isVioletEdge = p1.node.accent || p2.node.accent;
        ctx.strokeStyle = isVioletEdge
          ? `rgba(84, 51, 235, ${alpha})`
          : `rgba(0, 0, 0, ${alpha * 0.75})`;
        ctx.lineWidth = isVioletEdge ? 1.35 : 1;
        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.stroke();
      }

      // Painter's algorithm sort (back to front)
      const sorted = [...projected].sort((a, b) => b.z - a.z);
      for (const item of sorted) {
        const r = item.node.radius * item.perspective * 1.18;
        const depthAlpha = Math.max(0.42, Math.min(1, 0.85 - item.z * 0.25));

        if (item.node.accent) {
          ctx.save();
          ctx.fillStyle = `rgba(192, 181, 243, ${0.42 * depthAlpha})`;
          ctx.beginPath();
          ctx.arc(item.px, item.py, r * 1.85, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.fillStyle = item.node.accent
          ? `rgba(84, 51, 235, ${depthAlpha})`
          : `rgba(0, 0, 0, ${depthAlpha})`;
        ctx.beginPath();
        ctx.arc(item.px, item.py, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.font = `500 ${Math.max(10, Math.round(11 * item.perspective))}px Inter, system-ui, sans-serif`;
        ctx.fillStyle = item.node.accent ? "#5433eb" : `rgba(51, 47, 45, ${depthAlpha})`;
        ctx.textAlign = "center";
        ctx.fillText(item.node.label, item.px, item.py - r - 6);
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
    };
  }, []);

  return (
    <div className="constellation-stage" title="Drag to rotate 3D AST constellation">
      <canvas ref={canvasRef} className="constellation-canvas" aria-label="Interactive 3D AST metric constellation" />
      <span className="constellation-hint">Drag to rotate 3D AST</span>
    </div>
  );
}
