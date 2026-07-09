"use client";

import { useRef, useState, useEffect } from "react";

export default function MemeGenerator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [topText, setTopText] = useState("$HOODIE");
  const [bottomText, setBottomText] = useState("TO THE MOON");

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImgSrc(reader.result as string);
    reader.readAsDataURL(file);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!imgSrc) {
      canvas.width = 600;
      canvas.height = 600;
      ctx.fillStyle = "#171717";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#525252";
      ctx.font = "20px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Upload an image to start", canvas.width / 2, canvas.height / 2);
      return;
    }

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      drawText(ctx, canvas, topText, "top");
      drawText(ctx, canvas, bottomText, "bottom");
    };
    img.src = imgSrc;
  }, [imgSrc, topText, bottomText]);

  function drawText(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, text: string, pos: "top" | "bottom") {
    if (!text) return;
    const fontSize = Math.max(24, canvas.width * 0.08);
    ctx.font = `bold ${fontSize}px Impact, sans-serif`;
    ctx.textAlign = "center";
    ctx.lineWidth = fontSize / 12;
    ctx.strokeStyle = "black";
    ctx.fillStyle = "white";
    const y = pos === "top" ? fontSize * 1.2 : canvas.height - fontSize * 0.5;
    ctx.strokeText(text.toUpperCase(), canvas.width / 2, y);
    ctx.fillText(text.toUpperCase(), canvas.width / 2, y);
  }

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "hoodie-meme.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 w-full max-w-2xl mx-auto">
      <h3 className="text-lg font-semibold mb-4">$HOODIE Meme Generator</h3>

      <div className="space-y-3 mb-4">
        <input
          type="file"
          accept="image/*"
          onChange={onFile}
          className="text-sm text-neutral-400 file:mr-3 file:rounded-lg file:border-0 file:bg-amber-600 file:px-3 file:py-2 file:text-white file:text-sm hover:file:bg-amber-500"
        />
        <input
          value={topText}
          onChange={(e) => setTopText(e.target.value)}
          placeholder="Top text"
          className="w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
        />
        <input
          value={bottomText}
          onChange={(e) => setBottomText(e.target.value)}
          placeholder="Bottom text"
          className="w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
        />
      </div>

      <canvas ref={canvasRef} className="w-full rounded-xl border border-neutral-800" />

      <button
        onClick={download}
        disabled={!imgSrc}
        className="mt-4 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:bg-neutral-800 disabled:text-neutral-600 px-4 py-2 text-sm font-semibold"
      >
        Download PNG
      </button>
    </div>
  );
}
