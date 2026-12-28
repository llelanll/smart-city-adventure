function trophy(stage) {
  return (
    '<img class="cup" src="' +
    (stage ? "assets/scenes/prize" + stage + ".webp" : "assets/cup.webp") +
    '" alt="كأس الإنجاز">'
  );
}

function scene(stage, s) {
  const picture = (n) =>
    n.startsWith("/")
      ? "assets/irrigation/" + n.slice(1) + ".png"
      : "assets/scenes/" + n + ".webp";
  const pos = (x, y, w, h) =>
    `left:${x}%;bottom:${y}cqw;width:${w}%;height:${h}cqw`;
  const piece = (name, x, y, w, h, c = "", extra = "") =>
    `<img draggable="false" alt="" class="part ${c}" src="${picture(name)}" style="${pos(x, y, w, h)};${extra}">`;
  const drag = (name, target, action, x, y, tx, ty, w = 9, h = 8) => `
    <div class="scene-status" role="status">${action}</div>
    <button class="scene-source" aria-label="التقاط القطعة" style="${pos(x, y, w, h)}"><img draggable="false" alt="" src="${picture(name)}"></button>
    <button class="scene-target" aria-label="وضع القطعة" style="${pos(tx, ty, w, h)}"><img draggable="false" alt="" src="${picture(target)}"></button>`;
  let art = "";
  if (stage === 1) {
    for (const x of [4, 20]) {
      art +=
        piece("pole", x + 4.5, 6, 6, 11) +
        piece("rotor", x, 12, 15, 13, s ? "spinning" : "");
      art += piece("solar", x - 2, 1, 17, 11, s >= 2 ? "sunlit" : "idle");
    }
    art += piece("tower", 77, 2, 21, 21, s === 5 ? "sunlit" : "idle");
    for (const x of [42, 54, 66]) {
      art +=
        piece("battery", x, 4, 8, 15, "idle") +
        piece(
          "battery",
          x,
          4,
          8,
          15,
          "charging",
          "--level:" + Math.max(0, 100 - 25 * s) + "%",
        );
    }
    if (s >= 4) art += '<div class="power-line"></div>';
  }
  if (stage === 2) {
    art +=
      piece("belt", 21, 1, 43, 13, s ? "" : "idle") +
      piece("arm", 4, 2, 21, 20, s ? "working" : "idle");
    if (s >= 1 && s < 5) art += piece("chip", 24, 6, 6, 6, "carried");
    art +=
      piece("bot", 69, 2, 21, 20, "idle") +
      piece(
        "bot",
        69,
        2,
        21,
        20,
        s === 5 ? "dancing" : "charging",
        "--level:" + Math.max(0, 100 - 24 * s) + "%",
      );
    if (s === 1)
      art += drag(
        "chip",
        "chip",
        "اسحبي الشريحة إلى موضعها في الروبوت",
        4,
        1,
        76,
        6,
        7,
        7,
      );
    if (s >= 3) art += piece("arm", 51, 8, 15, 13, "working mirrored");
  }
  if (stage === 3) {
    art += '<div class="tracks ' + (s ? "fixed" : "") + '"></div>';
    art += '<div class="trainset ' + (s === 5 ? "moving" : "") + '">';
    for (const x of [9, 32, 55]) {
      const left = x - (s < 2 ? (78 - x) * 0.14 : 0);
      art += piece("coach", left, 4, 23, 11);
      if (x === 32)
        art += piece("doors", left + 8, 5, 7, 9, s >= 3 && s < 5 ? "slide-open" : "");
    }
    art += piece("engine", 78, 4, 22, 11) + "</div>";
    if (s < 5) art += piece("people", 16, 1, 13, 13, s === 4 ? "boarding" : "");
  }
  if (stage === 4) {
    art +=
      piece("pipe", 13, 4, 15, 6, s >= 2 ? "sunlit" : "idle") +
      piece("pipe", 42, 4, 36, 6, s >= 2 ? "sunlit" : "idle");
    art += piece(s ? "/open" : "/closed", 4, 2, 11, 12);
    if (!s)
      art += drag(
        "pipe",
        "pipe",
        "اسحبي الأنبوب إلى الفراغ في الشبكة",
        52,
        14,
        28,
        4,
        14,
        6,
      );
    else art += piece("pipe", 28, 4, 14, 6, s >= 2 ? "sunlit" : "");
    art +=
      piece("/tank", 72, 1, 21, 21, "idle") +
      piece(
        "/tank",
        72,
        1,
        21,
        21,
        "charging",
        "--level:" + Math.max(0, 80 - 16 * s) + "%",
      );
    if (s >= 2) art += '<div class="power-line flow"></div>';
    if (s >= 4)
      art += piece("fountain", 47, 6, 18, 17, s === 5 ? "gushing" : "idle");
    if (s === 5) art += piece("fountain", 24, 6, 17, 16, "gushing");
  }
  if (stage === 5) {
    art += piece("tree", 3, 2, 21, 21, s < 2 ? "idle" : "");
    if (s < 2) {
      art += drag(
        s ? "paper" : "bottle",
        s ? "green" : "blue",
        s ? "ضعي الورق في حاوية الورق" : "ضعي الزجاجة في حاوية البلاستيك",
        29,
        2,
        s ? 86 : 74,
        2,
        10,
        12,
      );
      art += piece(s ? "blue" : "green", s ? 74 : 86, 2, 10, 12, "wrong-bin");
    } else {
      art += piece("blue", 80, 2, 8, 10) + piece("green", 89, 2, 8, 10);
      for (const x of [30, 51, 62])
        art += piece(
          "tree",
          x,
          5,
          17,
          Math.min(17, 5 + (s - 2) * 6),
          "sprouting",
        );
      for (const x of [6, 15, 33, 58, 65])
        art += piece("flowers", x, 1, 9, 4 + s, "sprouting");
      if (s >= 4)
        art +=
          piece("butterfly", 25, 12, 6, 6, "flutter") +
          piece("bird", 73, 15, 8, 7, "flying");
      if (s === 5) art += piece("deer", 41, 1, 14, 14, "returning");
    }
  }
  return `<div class="work-site ${s === 5 ? "rescued" : ""}" style="background-image:url(assets/scenes/zone${stage}.webp)">${art}</div>`;
}

function sceneReady() {
  return !document.querySelector(".work-site:not(.assembled) .scene-source");
}
function mountScene(stage, step) {
  const site = document.querySelector(".work-site");
  const source = site.querySelector(".scene-source");
  if (!source) return;
  const target = site.querySelector(".scene-target");
  const status = site.querySelector(".scene-status");
  let start;
  function select() {
    site.classList.add("holding");
    status.textContent = "المسي الموضع المضيء أو أفلتي القطعة فيه";
  }
  function place() {
    if (!site.classList.contains("holding")) return;
    site.classList.add("assembled");
    source.hidden = true;
    status.textContent =
      stage === 5
        ? "أحسنتِ الفرز! أكملي الجدول."
        : "تمّ التركيب! أكملي الجدول.";
  }
  source.onpointerdown = (e) => {
    start = [e.clientX, e.clientY];
    source.setPointerCapture(e.pointerId);
    select();
  };
  source.onpointermove = (e) => {
    if (start)
      source.style.translate =
        e.clientX - start[0] + "px " + (e.clientY - start[1]) + "px";
  };
  source.onpointercancel = () => {
    start = null;
    source.style.translate = "";
  };
  source.onpointerup = (e) => {
    const r = target.getBoundingClientRect();
    if (
      e.clientX >= r.left &&
      e.clientX <= r.right &&
      e.clientY >= r.top &&
      e.clientY <= r.bottom
    )
      place();
    else if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 12)
      status.textContent = "جرّبي من جديد عند الموضع المضيء";
    source.onpointercancel();
  };
  source.onclick = (e) => {
    if (!e.detail) select();
  };
  target.onclick = place;
}
