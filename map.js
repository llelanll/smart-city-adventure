// The original illustration stays intact under every overlay.
// Points below are measured in its 1200 × 675 reference frame.
function city(final = false) {
  const all = state.mode === "class" && records().every((g) => g.step === 5);
  const percent = Math.round(
    (records().reduce((sum, g) => sum + g.step, 0) * 100) / 30,
  );
  const effects =
    '<canvas class="city-life" aria-hidden="true" width="1800" height="1013"></canvas>';
  if (final && all) {
    return (
      effects +
      `<div class="city-win">
      <img class="hero-engineer" alt="مهندسة المدينة" src="assets/irrigation/engineer.png">
      <div>
        <h1>بالتفكير الرياضي والعمل الجماعي أنقذنا المدينة الذكية!</h1>
        <div class="city-trophies">${records()
          .map(
            (g, i) =>
              `<div style="--i:${i}">${trophy(i)}<b>المجموعة ${digit(i + 1)}</b><div>${stars(g.stars)}</div></div>`,
          )
          .join("")}</div>
        <div class="row"><button class="go" data-act="teacher">لوحة المعلمة</button><button data-act="create">ابتكري محطتك</button>
        <button data-act="map">المدينة · ١٠٠٪</button></div>
      </div>
    </div>`
    );
  }
  const lesson = state.mode === "class";
  const stages = [
    "الري الذكي",
    "الطاقة الذكية",
    "مصنع الروبوتات",
    "النقل الذكي",
    "محطة المياه",
    "البيئة الذكية",
  ];
  const labels = stages
    .map((n, i) => {
      const g = records()[i],
        active = lesson ? i === state.team : true,
        done = g.step === 5;
      const marker = done
        ? `<span class="map-award">${stars(g.stars)}</span>`
        : "";
      const status = !lesson
        ? ""
        : done
          ? "تمّ"
          : active
            ? g.step
              ? "تابعي"
              : "ابدئي"
            : "";
      const x = [20, 51, 82, 19, 50, 82][i];
      const y = i < 3 ? 38 : 78;
      return `<button class="zone ${active ? "selected" : ""} ${done ? "restored" : ""}" data-act="stage${i}" style="left:${x}%;top:${y}%" ${active ? "" : "disabled"}>
    ${marker}<span class="zone-id">${digit(i + 1)}</span>${n}${status ? `<small>${status}</small>` : ""}</button>`;
    })
    .join("");
  const modes = [
    ["class", "الحصة"],
    ["practice", "تدريب"],
    ["challenge", "تحدٍّ"],
  ]
    .map(
      ([id, name]) =>
        `<button data-act="${id}" aria-pressed="${id === state.mode}">${name}</button>`,
    )
    .join("");
  return (
    effects +
    labels +
    `<nav class="city-bar">
    <div class="city-progress"><b>إنقاذ المدينة · ${digit(percent)}٪</b><progress max="100" value="${percent}"></progress></div>
    <div class="city-modes">${modes}</div>
    ${all ? '<button class="go" data-act="final">الاحتفال</button>' : ""}
    <button data-act="teacher">لوحة المعلمة</button>
  </nav>`
  );
}

function mountCity(final = false) {
  const canvas = document.querySelector(".city-life");
  if (!canvas) return;
  const c = canvas.getContext("2d");
  c.scale(canvas.width / 1200, canvas.height / 675);
  const art = new Image(),
    sparkle = new Image();
  art.src = "assets/city.webp";
  sparkle.src = "assets/star.webp";
  const done = records().map((g) => g.step === 5);
  const lights = [
    [172, 163],
    [558, 209],
    [1027, 171],
    [276, 383],
    [614, 403],
    [998, 390],
  ];
  const blades = [
    [550, 109, 0],
    [612, 82, 0.12],
    [675, 110, 0.24],
  ];
  const falls = [
    [413, 54, 69, 63],
    [730, 1, 42, 65],
    [837, 2, 37, 31],
    [615, 566, 68, 61],
    [708, 551, 50, 52],
    [620, 480, 42, 41],
    [952, 427, 17, 23],
  ];
  const rivers = [
    [445, 130, 50, 8],
    [677, 77, 47, 13],
    [425, 347, 39, 14],
    [783, 357, 51, 15],
    [355, 592, 60, 16],
    [650, 637, 186, 19],
    [7, 222, 12, 25],
  ];
  const light = (x, y, r, color) => {
    const bloom = c.createRadialGradient(x, y, 0, x, y, r);
    bloom.addColorStop(0, color);
    bloom.addColorStop(1, "transparent");
    c.fillStyle = bloom;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  function rotor(x, y, angle) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    for (let b = 0; b < 3; b++) {
      c.save();
      c.rotate((b * Math.PI * 2) / 3);
      // Cut the first blade out of the painted turbine and revolve it on the original hub.
      c.clip(new Path2D("M-2 -2L-8 -9L-16 -43Q-8 -36 -1 -12L1 -2Z"));
      c.drawImage(art, -550, -109, 1200, 675);
      c.restore();
    }
    c.restore();
    c.drawImage(
      art,
      (544 * art.width) / 1200,
      (103 * art.height) / 675,
      (12 * art.width) / 1200,
      (12 * art.height) / 675,
      x - 6,
      y - 6,
      12,
      12,
    );
  }
  function train(t) {
    // Move copies of the original engine and its carriage along the viaduct.
    const d = 105 * (1 - Math.cos(t * 0.47));
    if (d < 1) return;
    c.save();
    c.clip(new Path2D("M0 504 L248 420 L299 412 L301 437 L0 548 Z"));
    c.translate(-d, d * 0.346);
    function carriage(dx, nose) {
      c.save();
      c.translate(dx, -dx * 0.346);
      c.clip(
        new Path2D(
          nose
            ? "M179 477 Q181 466 201 451 L251 435 L252 457 L195 480 Z"
            : "M252 434 L301 417 L302 440 L252 458 Z",
        ),
      );
      c.drawImage(art, 0, 0, 1200, 675);
      c.restore();
    }
    carriage(0, true);
    for (let i = 0; i < 6; i++) carriage(i * 49, false);
    c.restore();
  }
  function fountain(x, y, t, r) {
    for (let side of [-1, 1])
      for (let n = 0; n < 36; n++) {
        const p = (t * 1.25 + n * 0.618) % 1;
        c.fillStyle = n % 2 ? "#dfffffff" : "#7aeeff";
        c.fillRect(
          x + side * p * (r - 3 * Math.sin(n)),
          y - r * 6 * p * (1 - p),
          1.8,
          2.8,
        );
      }
  }
  let foliage;
  function leafTexture() {
    if (foliage) return foliage;
    const tile = document.createElement("canvas");
    tile.width = tile.height = 42;
    const leaves = tile.getContext("2d");
    const ratio = art.width / 1200;
    leaves.drawImage(
      art,
      553 * ratio,
      73 * ratio,
      25 * ratio,
      25 * ratio,
      0,
      0,
      42,
      42,
    );
    foliage = c.createPattern(tile, "repeat");
    return foliage;
  }
  function frame(ms) {
    if (!canvas.isConnected) return;
    requestAnimationFrame(frame);
    if (ms - last < 32) return;
    last = ms;
    const t = ms / 1000;
    c.clearRect(0, 0, 1200, 675);
    if (art.naturalWidth) {
      if (done[3]) train(t);
      if (done[1]) {
        // Hide only the original static blades with neighboring foliage.
        c.save();
        c.clip(
          new Path2D(
            "M532 65 L537 65 L552 104 L554 105 L563 105 L588 117 L586 122 L554 114 L547 114 L520 141 L516 137 L545 105 L538 97 Z M600 34 L604 34 L617 68 L616 76 L630 80 L656 95 L654 100 L615 87 L607 90 L581 116 L577 113 L599 87 L607 81 L602 69 Z M668 63 L675 64 L680 104 L713 127 L710 131 L677 115 L670 115 L640 137 L637 133 L668 108 Z",
          ),
        );
        c.fillStyle = leafTexture();
        c.fillRect(510, 30, 210, 120);
        c.restore();
        for (const [x, y, tilt] of blades) rotor(x, y, t * 1.8 + tilt);
      }
    }
    for (const [x, y, w, h] of falls) {
      for (let i = 0; i < 45; i++) {
        const p = (i * 0.41 + t * 1.45) % 1;
        c.fillStyle = i % 2 ? "#a2efff77" : "#ffffff99";
        c.fillRect(
          x + w * ((i * 0.618) % 1) + p * 6,
          y + h * p * p,
          1.7,
          2 + p * 6,
        );
      }
    }
    for (const [x, y, w, h] of rivers) {
      for (let i = 0; i < 21; i++) {
        const u = t * 0.25 + i * 0.618;
        c.fillStyle =
          "rgba(218,255,255," + (0.28 + 0.21 * Math.sin(u * 22)) + ")";
        c.fillRect(
          x + w * (2 * (u % 1) - 1),
          y + h * Math.sin(i * 47),
          5 + 3 * Math.cos(u * 25),
          1.5,
        );
      }
    }
    if (done[4]) {
      fountain(540, 443, t, 24);
      fountain(678, 433, t, 22);
    }
    if (done[0]) {
      fountain(181, 250, t, 18);
      fountain(232, 251, t, 16);
    }
    lights.forEach(([x, y], i) => {
      c.save();
      c.translate(x, y);
      c.scale(1, 0.65);
      if (!done[i] && state.mode === "class" && state.team !== i)
        light(0, 0, 217, "rgba(1,30,51,.68)");
      if (done[i]) {
        c.globalCompositeOperation = "lighter";
        for (let j = 0; j < 6; j++)
          light(
            23 * (j - 3),
            Math.cos(j) * 12,
            36,
            "rgba(255,197,52," + (0.31 + 0.12 * Math.sin(2 * t + j)) + ")",
          );
      }
      c.restore();
      if (done[i] && sparkle.naturalWidth && (i === 0 || i === 5)) {
        for (let j = 0; j < 10; j++) {
          const size = 14 + 8 * Math.sin(t * 3 + j);
          c.drawImage(
            sparkle,
            x + 105 * Math.sin(j * 3.7),
            y + 38 * Math.cos(j) + 5 * Math.sin(t + j),
            size,
            size,
          );
        }
      }
    });
    if (final && sparkle.naturalWidth) {
      for (let i = 0; i < 90; i++) {
        const size = 8 + (12 * (i % 7)) / 7;
        c.save();
        c.translate(
          ((i * 137) % 1200) + 15 * Math.sin(t + i),
          (t * 75 + i * 73) % 680,
        );
        c.rotate(i + t * 2);
        c.drawImage(sparkle, -size / 2, -size / 2, size, size);
        c.restore();
      }
    }
  }
  let last = -100;
  requestAnimationFrame(frame);
}
