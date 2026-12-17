export function createHarborPanoramaTexture(THREE, maxAnisotropy = 4, tone = "night", buildings = true) {
  const art = document.createElement("canvas");
  art.width = 4096;
  art.height = 2048;
  const ctx = art.getContext("2d");
  const width = art.width;
  const height = art.height;
  const horizon = 1250;

  const skyStops = tone === "day"
    ? [[0, "#b95f68"], [.55, "#d88a80"], [1, "#efb89e"]]
    : tone === "morning"
      ? [[0, "#638bb6"], [.55, "#a8c5d3"], [1, "#f0c9aa"]]
      : [[0, "#041239"], [.55, "#08245c"], [1, "#1161a0"]];
  const sky = ctx.createLinearGradient(0, 0, 0, horizon + 140);
  skyStops.forEach(([position, color]) => sky.addColorStop(position, color));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Bands of blue cloud glow loop smoothly at the panorama seam.
  for (let band = 0; band < 18; band++) {
    ctx.beginPath();
    for (let x = 0; x <= width; x += 32) {
      const phase = x / width * Math.PI * 6 + band * .72;
      const y = 290 + band * 37 + Math.sin(phase) * 34 + Math.sin(phase * 2) * 12;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(51,124,222,${.018 + (band % 4) * .009})`;
    ctx.lineWidth = 42 + (band % 3) * 18;
    ctx.stroke();
  }

  // A low, continuous Rokko-like ridge wraps around the horizon.
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  for (let x = 0; x <= width; x += 24) {
    const y = horizon - 138 - Math.sin(x / width * Math.PI * 8) * 48 - Math.sin(x / width * Math.PI * 19) * 22;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, horizon + 40);
  ctx.lineTo(0, horizon + 40);
  ctx.closePath();
  const ridge = ctx.createLinearGradient(0, horizon - 220, 0, horizon + 40);
  ridge.addColorStop(0, tone === "day" ? "#76575a" : tone === "morning" ? "#52677b" : "#122e57");
  ridge.addColorStop(1, tone === "day" ? "#303e49" : tone === "morning" ? "#354a58" : "#07162f");
  ctx.fillStyle = ridge;
  ctx.fill();

  // Sea and a fine, unbroken strip of harbor lights.
  const sea = ctx.createLinearGradient(0, horizon, 0, height);
  sea.addColorStop(0, tone === "day" ? "#b77670" : tone === "morning" ? "#5f8eab" : "#07518a");
  sea.addColorStop(.2, tone === "day" ? "#657a85" : tone === "morning" ? "#47748f" : "#063b70");
  sea.addColorStop(1, tone === "day" ? "#344650" : tone === "morning" ? "#263e52" : "#041631");
  ctx.fillStyle = sea;
  ctx.fillRect(0, horizon, width, height - horizon);
  ctx.fillStyle = "rgba(106,215,255,.62)";
  ctx.fillRect(0, horizon - 3, width, 5);

  if (buildings) {
  // A varied continuous city silhouette with hundreds of lit windows.
  let seed = 29;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  let x = 0;
  let buildingIndex = 0;
  const facades = ["#193550", "#223b55", "#2b455b", "#172f4a", "#30475a", "#20364c"];
  while (x < width) {
    const w = 58 + random() * 118;
    const h = 170 + random() * 330;
    const top = horizon - h;
    ctx.fillStyle = facades[buildingIndex % facades.length];
    ctx.fillRect(x, top, w, h);
    ctx.fillStyle = "rgba(173,218,240,.38)";
    ctx.fillRect(x + 5, top + 4, w - 10, 3);
    if (buildingIndex % 4 === 1) {
      ctx.fillStyle = "#283d51";
      ctx.fillRect(x + w * .55, top - 24, 4, 24);
    }
    const columns = Math.max(3, Math.floor(w / 17));
    const rows = Math.floor(h / 22);
    for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
      const lit = random() > .36;
      ctx.fillStyle = lit ? (random() > .52 ? "rgba(255,218,153,.94)" : "rgba(163,219,255,.84)") : "rgba(8,24,43,.9)";
      ctx.fillRect(x + 8 + column * (w - 16) / columns, top + 13 + row * 21, Math.max(4, (w - 24) / columns * .54), 7);
    }
    x += w + 8;
    buildingIndex++;
  }

  // The red Port Tower landmark glows against the dark ridge.
  const towerX = width * .72;
  ctx.save();
  ctx.shadowColor = "#ff3150";
  ctx.shadowBlur = 32;
  ctx.fillStyle = "#f32f4b";
  ctx.beginPath();
  ctx.moveTo(towerX - 58, horizon); ctx.lineTo(towerX - 18, horizon - 205);
  ctx.lineTo(towerX - 28, horizon - 260); ctx.lineTo(towerX - 42, horizon - 465);
  ctx.lineTo(towerX + 42, horizon - 465); ctx.lineTo(towerX + 28, horizon - 260);
  ctx.lineTo(towerX + 18, horizon - 205); ctx.lineTo(towerX + 58, horizon); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#f2d8c2";
  ctx.fillRect(towerX - 45, horizon - 405, 90, 34);
  ctx.fillStyle = "#fff0c9";
  ctx.fillRect(towerX - 39, horizon - 399, 78, 5);
  ctx.fillRect(towerX - 39, horizon - 382, 78, 5);
  ctx.strokeStyle = "rgba(255,227,211,.88)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const y = horizon - 330 + i * 42;
    ctx.beginPath();
    ctx.moveTo(towerX - 28 + i * 2, y); ctx.lineTo(towerX + 28 - i * 2, y + 42);
    ctx.moveTo(towerX + 28 - i * 2, y); ctx.lineTo(towerX - 28 + i * 2, y + 42);
    ctx.stroke();
  }

  }
  // Fireworks are spaced around the panorama so a full turn reveals more than one.
  function firework(cx, cy, radius, seedOffset) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const colors = ["#b8f4ff", "#e4d8ff", "#fff1ce", "#8dbdff"];
    for (let ray = 0; ray < 210; ray++) {
      const angle = ray / 210 * Math.PI * 2 + seedOffset;
      const reach = radius * (.54 + ((ray * 37 + seedOffset * 91) % 47) / 100);
      const ex = cx + Math.cos(angle) * reach;
      const ey = cy + Math.sin(angle) * reach * .78 + ((ray % 7) - 3) * 1.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx + Math.cos(angle) * reach * .62, cy + Math.sin(angle) * reach * .48, ex, ey);
      ctx.strokeStyle = colors[ray % colors.length];
      ctx.globalAlpha = .4 + (ray % 5) * .1;
      ctx.lineWidth = ray % 11 === 0 ? 2.5 : 1.25;
      ctx.stroke();
      ctx.beginPath(); ctx.arc(ex, ey, ray % 9 === 0 ? 2.4 : 1.3, 0, Math.PI * 2);
      ctx.fillStyle = "#fff"; ctx.globalAlpha = .94; ctx.fill();
    }
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * .34);
    core.addColorStop(0, "rgba(255,255,255,.96)");
    core.addColorStop(.18, "rgba(190,227,255,.56)");
    core.addColorStop(1, "rgba(70,130,255,0)");
    ctx.globalAlpha = 1; ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, radius * .34, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  firework(width * .18, 430, 245, 1.7);
  firework(width * .48, 555, 150, 3.1);
  firework(width * .91, 390, 205, .4);

  // Long, fine reflections shimmer below the continuous waterfront.
  for (let i = 0; i < 460; i++) {
    const rx = (i * 149) % width;
    const ry = horizon + 28 + ((i * 67) % (height - horizon - 50));
    ctx.fillStyle = i % 5 === 0 ? "rgba(123,218,255,.3)" : "rgba(93,167,220,.15)";
    ctx.fillRect(rx, ry, 9 + ((i * 17) % 68), 1 + (i % 2));
  }

  const texture = new THREE.CanvasTexture(art);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}
