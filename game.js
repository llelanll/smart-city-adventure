const $ = (selector) => document.querySelector(selector);
const screenArea = $("#screen");
const digit = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
const groupRecord = (variant = 0) => ({
  step: 0,
  stars: 0,
  correct: 0,
  wrong: 0,
  hints: 0,
  seconds: 0,
  pre: null,
  post: null,
  variant,
  history: [],
});
const fresh = () => ({
  mode: "class",
  team: 0,
  remaining: 2700,
  groups: Array.from({ length: 6 }, () => groupRecord()),
  extra: {},
});
const key = "smart-city-class-v2";
let stage = 0,
  finishTimer;
function records() {
  if (state.mode === "class") return state.groups;
  const id = state.mode + state.team;
  return (state.extra[id] ??= Array.from({ length: 6 }, (_, i) =>
    groupRecord(state.mode === "challenge" ? i + 1 : 0),
  ));
}
function current() {
  return records()[stage];
}
function pause() {
  if (deadline) {
    clock();
    deadline = 0;
    clock();
  }
}
function go(next) {
  clearTimeout(finishTimer);
  $("aside").textContent = "";
  view = next;
  save();
  render();
}
function openStage(i) {
  state.mode = "class";
  state.team = i;
  stage = i;
  go("play");
}
let state = fresh(),
  deadline = 0,
  view = "map",
  toast,
  storageOK = true;
try {
  state = JSON.parse(localStorage.getItem(key)) || state;
} catch {
  storageOK = false;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    storageOK = false;
  }
}
function tell(message) {
  clearTimeout(toast);
  $("aside").textContent = message;
  toast = setTimeout(() => ($("aside").textContent = ""), 3500);
}
function clock() {
  if (deadline) {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    if (state.remaining !== seconds) {
      if (view === "play" && state.mode === "class" && current().step < 5)
        current().seconds += Math.max(0, state.remaining - seconds);
      state.remaining = seconds;
      save();
    }
    if (!seconds) {
      deadline = 0;
      tell("انتهى وقت الحصة، يمكنكن متابعة المراجعة");
    }
  }
  const s = state.remaining;
  $("#timer").innerHTML =
    '<bdi dir="ltr">' +
    digit(
      [Math.floor(s / 60), s % 60]
        .map((x) => String(x).padStart(2, "0"))
        .join(":"),
    ) +
    "</bdi> " +
    (deadline ? "إيقاف" : s === 0 ? "إعادة" : s === 2700 ? "بدء" : "متابعة");
}
setInterval(clock, 250);
$("#timer").onclick = () => {
  if (state.mode !== "class") return tell("عودي إلى وضع الحصة لتشغيل المؤقت");
  if (deadline) {
    clock();
    deadline = 0;
  } else if (!state.remaining) state.remaining = 2700;
  else deadline = Date.now() + state.remaining * 1000;
  save();
  clock();
};
clock();
const names = [
  "الري الذكي",
  "الطاقة",
  "الروبوتات",
  "النقل",
  "المياه",
  "البيئة",
];
const btn = (label, action, style = "") =>
  `<button class="${style}" data-act="${action}">${label}</button>`;
const stars = (n) =>
  '<img class="star" src="assets/star.webp" alt="نجمة">'.repeat(n);

const home = btn("خريطة المدينة", "map");
const panel = (html) => '<div class="panel">' + html + "</div>";
const row = (html) => '<div class="row">' + html + "</div>";
function garden(step, task, content) {
  const plant = step === 5 ? "fruit" : step >= 4 ? "recovering" : "wilted";
  const picture = (name, style, alt) =>
    `<img class="${style}" alt="${alt}" src="assets/irrigation/${name}.png">`;
  const feedback = stage
    ? [
        "لنصلح النظام معًا!",
        "اكتشفتِ القاعدة!",
        "أحسنتِ يا مهندسة المدينة!",
        "رائع، اكتمل الجدول!",
        "حددتِ الخطأ!",
        "نجحتِ في إصلاح النظام!",
      ][step]
    : [
        "لننقذ نباتات الفراولة!",
        "أحسنتنّ، فُتح الصمام!",
        "بدأ تدفّق الماء!",
        "رائع، يعمل الرشاش الآن!",
        "عادت الخضرة إلى الحديقة!",
        "أثمرت جهودكنّ!",
      ][step];
  const bed = (side) =>
    picture(
      plant,
      "bed " + side,
      ["نباتات ذابلة", "نباتات تنمو", "فراولة مثمرة"][
        step === 5 ? 2 : step === 4 ? 1 : 0
      ],
    );
  return `<div class="orchard" data-step="${step}">
    ${
      stage
        ? scene(stage, step)
        : `<div class="terrace">
      ${picture("tank", "tank", "خزان المياه")}
      ${picture(step ? "open" : "closed", "valve", step ? "صمام مفتوح" : "صمام مغلق")}
      ${bed("east")}${bed("west")}
      ${step >= 2 ? picture("sprinkler", "spray", "رشاش المياه") + '<canvas class="drops" width="1000" height="310"></canvas>' : ""}
    </div>`
    }
    <div class="panel lesson">
      <div class="mentor">
        <button class="engineer" data-act="hint" aria-label="تلميح المهندسة">${picture("engineer", "", "المهندسة")}</button>
        <div class="speech" aria-live="polite"><b>${feedback}</b><p>${task}</p>
        ${step < 5 ? btn("تلميح المهندسة", "hint") : btn("راجعي القاعدة", "hint")}</div>
      </div>
      <div class="exercise">${content}</div>
    </div></div>`;
}

function guide(message) {
  const speech = $(".speech");
  speech.dataset.original ??= speech.innerHTML;
  const back = speech.querySelector("button");
  back.textContent = "العودة إلى المهمة";
  back.dataset.act = "task";
  speech.querySelector("p").textContent = message;
  speech.querySelector("b").textContent = "المهندسة معكنّ";
  $(".engineer").animate(
    [{ rotate: "0deg" }, { rotate: "-5deg" }, { rotate: "0deg" }],
    450,
  );
}

// Each droplet follows a ballistic arc from the sprinkler to one bed.
function water(step) {
  const surface = $(".drops");
  if (!surface) return;
  const ctx = surface.getContext("2d");
  function frame(time) {
    if (!surface.isConnected) return;
    ctx.clearRect(0, 0, 1000, 310);
    for (const side of [-1, 1]) {
      for (let i = 0; i < (step === 2 ? 26 : 70); i++) {
        const u = (time / 870 + i * 0.618) % 1;
        const x = 500 + side * (12 + (135 + 45 * Math.sin(i * 12)) * u);
        const y = 164 + 40 * u - (200 + 52 * Math.cos(i * 2)) * u * (1 - u);
        ctx.fillStyle = i % 3 ? "#aefaff" : "#ffffff";
        ctx.beginPath();
        ctx.ellipse(x, y, 1.6, 3.5, side * (1.1 + u * 2), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

const units = [
  ["أحواض", "لترات", "ذبلت الفراولة. اكتشفي قاعدة الري."],
  ["ألواح", "وحدات طاقة", "توقفت المحطة. ما قاعدة إنتاج الطاقة؟"],
  ["روبوتات", "قطع", "توقّف المصنع. اكتشفي قاعدة عدد القطع."],
  ["عربات", "ركاب", "توقفت القطارات. اكتشفي قاعدة سعة العربات."],
  ["مضخات", "وحدات ماء", "توقفت المضخات. اكتشفي قاعدة الضخ في زمن ثابت."],
  ["مناطق", "أشجار", "تضررت المحمية. اكتشفي قاعدة زراعة الأشجار."],
];
const prizes = [
  "قطرة الحياة",
  "بطلات الطاقة",
  "مهندسات الروبوتات",
  "قائدات النقل الذكي",
  "حارسات المياه",
  "بطلات البيئة",
];
const modes = { class: "الحصة", practice: "تدريب", challenge: "تحدٍّ" };
function lesson() {
  const g = current(),
    s = g.step;
  const { inputs, outputs, factor, readings, blanks, fault, choices } = mission(
    stage,
    g.variant,
  );
  const [input, output, story] = units[stage];
  const x = inputs[blanks[s-1] ?? fault];
  const task = [
    story + " تجاهلي قراءة خاطئة.",
    "أوجدي المُخْرَجَة للمُدْخَلَة " + digit(x),
    "أكملي المُخْرَجَة للمُدْخَلَة " + digit(x),
    "المسي المُخْرَجَة الخاطئة.",
    "صحّحي المُخْرَجَة للمُدْخَلَة " + digit(x),
    "فزتنّ بكأس " + prizes[stage],
  ][s];
  const last = [inputs.findIndex((_,i)=>!blanks.includes(i)&&i!==fault), ...blanks, fault, fault][s - 1];
  const explanation =
    s === 0
      ? names[stage]
      : s === 4
        ? "الفرق لا يتبع القاعدة"
        : digit(inputs[last]) +
          " × " +
          digit(factor) +
          " = " +
          digit(outputs[last]);
  const line =
    '<div class="statusline"><b>' +
    names[stage] +
    '</b><progress max="5" value="' +
    s +
    '"></progress><span>' +
    digit(s) +
    " من ٥</span>" +
    stars(g.stars) +
    '<bdi dir="ltr">' +
    (s ? explanation : "") +
    "</bdi></div>";
  let content;
  if (s === 5) {
    const complete =
      state.mode === "class" && state.groups.every((r) => r.step === 5);
    content =
      line +
      row(trophy(stage) + "<h1>عاد النظام للعمل!</h1>") +
      row(
        home +
          btn(
            complete
              ? "الاحتفال"
              : state.mode === "class"
                ? "المجموعة التالية"
                : "تدريب جديد",
            complete ? "final" : state.mode === "class" ? "next" : "again",
            "go",
          ) +
          btn("إعادة اللعب", "again"),
      );
  } else {
    const cells = outputs.map((v, i) => {
      if (s === 3) return btn(digit(readings[i]), "pick" + i);
      if (
        (s === 4 && i === fault) ||
        (s === 1 && i === blanks[0]) ||
        (s === 2 && i === blanks[1])
      )
        return btn("؟", "pad", "go");
      return s < 3 && blanks.slice(s).includes(i) ? "—" : digit(readings[i]);
    });
    const table =
      '<table dir="rtl"><tr><th>المدخلات (' +
      input +
      ")</th>" +
      inputs.map((v) => "<td>" + digit(v) + "</td>").join("") +
      "</tr><tr><th>المخرجات (" +
      output +
      ")</th>" +
      cells.map((v) => "<td>" + v + "</td>").join("") +
      "</tr></table>";
    let options =
      s === 0
        ? choices
            .map((v) => btn("اضربي في " + digit(v), "pick" + v, "go"))
            .join("")
        : s === 3
          ? "اختاري من الجدول"
          : btn("لوحة الأرقام", "pad", "go");
    if (s > 0) options += "<span>القاعدة × " + digit(factor) + "</span>";
    content = line + table + row(options + home);
  }
  screenArea.innerHTML = garden(s, task, content);
  if (stage) mountScene(stage, s);
  else water(s);
}
function render() {
  const g = current();
  $("#teams").textContent =
    (state.mode === "class" ? "المجموعة " : modes[state.mode] + " · مجموعة ") +
    digit(state.team + 1) +
    (view === "play" && g.step < 5 ? " · الطالبة " + digit(g.step + 1) : "");
  $("#timer").disabled = state.mode !== "class";
  if (view === "create") return creative();
  if (view === "teacher") return teacher();
  if (view === "play") return lesson();
  if (view === "map" || view === "final") {
    screenArea.innerHTML = city(view === "final");
    mountCity(view === "final");
  } else if (view === "teams") {
    screenArea.innerHTML = panel(
      "<h1>اختاري المجموعة</h1><p>٥ طالبات في كل مجموعة · مهمة لكل طالبة</p><div class='grid'>" +
        state.groups
          .map((r, i) =>
            btn(
              "المجموعة " +
                digit(i + 1) +
                "<br>" +
                names[i] +
                " " +
                stars(r.stars),
              "team" + i,
              state.team === i ? "go" : "",
            ),
          )
          .join("") +
        "</div>" +
        home,
    );
  } else if (view === "info") {
    screenArea.innerHTML = panel(
      "<h1>إنقاذ المدينة الذكية</h1><p>الرياضيات · الصف الخامس · جداول الدوال باستخدام الضرب</p><p>تعطّلت أنظمة المدينة الستة. يا مهندسات المدينة، استخدمن جداول الدوال<br>لإصلاحها معًا. لكل طالبة مهمة، والمسِي المهندسة لطلب تلميح.</p><p>إعداد وتنفيذ المعلمة حسناء ناصر الحارثي<br>الابتدائية الثامنة بمكة المكرمة<br>مديرة المدرسة نجلاء دشين العتيبي<br>مسابقة المعلم المبتكر ٢٠٢٧</p>" +
        row(home + btn("حصة جديدة", "reset")),
    );
  } else if (view === "reset") {
    screenArea.innerHTML = panel(
      "<h1>هل تريدين مسح نتائج الحصة والتدريب والتقويم؟</h1>" +
        row(home + btn("نعم، ابدئي حصة جديدة", "clear")),
    );
  }
  if (!storageOK) tell("الحفظ غير متاح في هذا المتصفح");
}
function pad() {
  const g = current(),
    m = mission(stage, g.variant);
  const x = m.inputs[m.blanks[g.step-1] ?? m.fault];
  screenArea.insertAdjacentHTML(
    "beforeend",
    '<div class="keypad" role="dialog" aria-label="لوحة الأرقام"><div><p>المُدْخَلَة ' +
      digit(x) +
      " · القاعدة × " +
      digit(m.factor) +
      '</p><output dir="ltr"></output><div class="digits">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9]
        .map((i) => btn(digit(i), "num" + i))
        .join("") +
      btn("مسح", "erase") +
      btn("٠", "num0") +
      btn("تحقّقي", "submit", "go") +
      "</div>" +
      btn("العودة للجدول", "close") +
      "</div></div>",
  );
}
function answer(value) {
  const g = current(),
    m = mission(stage, g.variant),
    s = g.step;
  if (s >= 5) return;
  const ok = m.answers[s] === value;
  g.history.push({
    task: s + 1,
    answer: s === 3 ? m.inputs[value] : value,
    ok,
  });
  if (!ok) {
    g.wrong++;
    save();
    return guide(
      s === 0
        ? "فكّري في العلاقة بين المُدْخَلَة والمُخْرَجَة. اختبري القاعدة على زوجين."
        : s === 3
          ? "اضربي كل مُدْخَلَة في العامل وقارني الناتج بما في الجدول."
          : "اضربي المُدْخَلَة المطلوبة في عامل الضرب.",
    );
  }
  g.correct++;
  g.step++;
  g.stars = award(g);
  save();
  render();
  $(".statusline").animate(
    [
      { background: "#ffdc73", scale: 0.94 },
      { background: "transparent", scale: 1 },
    ],
    900,
  );
  if (state.mode === "class" && state.groups.every((r) => r.step === 5)) {
    finishTimer = setTimeout(() => go("final"), 5500);
  }
}
$("#teams").onclick = () => go("teams");
$("#dashboard").onclick = () => {
  state.mode = "class";
  go("teacher");
};
$("#info").onclick = () => go("info");
$("#full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    tell("استخدمي ملء الشاشة من قائمة المتصفح");
  }
};
document.onfullscreenchange = () =>
  ($("#full").textContent = document.fullscreenElement
    ? "تصغير"
    : "ملء الشاشة");
screenArea.onclick = (e) => {
  const action = e.target.closest("[data-act]")?.dataset.act;
  if (!action) return;
  const g = current(),
    s = g.step;
  if (action === "create") return go("create");
  if (action === "count") {
    if (state.until) stopCreative();
    else state.until = Date.now() + (state.left || 300)*1000;
    save(); return creative();
  }
  if (action === "restart") {
    state.left=300; state.until=0; save(); return creative();
  }
  if (action === "clear") {
    deadline = 0;
    state = fresh();
    stage = 0;
    clock();
    return go("map");
  }
  if (Object.hasOwn(modes, action)) {
    pause();
    state.mode = action;
    return go("map");
  }
  if (action === "teacher") {
    state.mode = "class";
    return go("teacher");
  }
  if (/^team\d$/.test(action)) {
    state.team = Number(action.at(-1));
    return go("map");
  }
  if (action.startsWith("stage")) {
    const i = Number(action.at(-1));
    if (state.mode === "class" && state.team !== i)
      return tell("اختاري المجموعة " + digit(i + 1) + " أولًا");
    stage = i;
    return go("play");
  }
  if (action === "next") {
    state.team = state.groups.findIndex((r) => r.step < 5);
    return go("map");
  }
  if (action === "again") {
    if (state.mode === "class") state.mode = "practice";
    pause();
    records()[stage] = groupRecord(
      state.mode === "challenge" ? g.variant + 1 : 0,
    );
    return go("play");
  }
  if (action === "task") {
    const speech = $(".speech");
    speech.innerHTML = speech.dataset.original;
    delete speech.dataset.original;
    return;
  }
  if (action === "hint") {
    const m = mission(stage, g.variant);
    if (s < 5) {
      g.hints++;
      save();
    }
    return guide(
      [
        "جرّبي كل عامل. أيّها يوافق ثلاثة أزواج؟",
        "اجمعي عامل الضرب بعدد مرات المُدْخَلَة.",
        "اضربي المُدْخَلَة في العامل نفسه.",
        "قارني كل مُخْرَجَة بحاصل ضرب مُدْخَلَتها في العامل.",
        "اجمعي قيمة القاعدة مرة لكل وحدة من المُدْخَلَة.",
        "نضرب عدد " +
          units[stage][0] +
          " في " +
          digit(m.factor) +
          " لإيجاد المُخْرَجَة.",
      ][s],
    );
  }
  if (action === "close") return $(".keypad").remove();
  if (action === "erase") return ($("output").textContent = "");
  if (action.startsWith("num")) {
    if ($("output").textContent.length < 2)
      $("output").textContent += digit(action.at(-1));
    return;
  }
  if (action === "submit") {
    const raw = $("output").textContent;
    if (!raw) return;
    $(".keypad").remove();
    return answer(
      Number(raw.replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c))),
    );
  }
  if (action === "pad" || action.startsWith("pick")) {
    if (stage && typeof sceneReady === "function" && !sceneReady())
      return tell("أكملي تركيب القطعة في المشهد أولًا");
    return action === "pad" ? pad() : answer(Number(action.slice(4)));
  }
  go(action);
};
render();
// Native image elements also work when index.html is opened via file://.
const sprites = ["taxi", "bus"].map((name) => {
  const image = new Image();
  image.src = "assets/" + name + ".webp";
  return image;
});
Promise.all(sprites.map((i) => i.decode()))
  .then(
    () =>
      new Phaser.Game({
        type: Phaser.CANVAS,
        parent: "world",
        width: 1600,
        height: 900,
        transparent: true,
        audio: { noAudio: true },
        banner: false,
        scene: {
          create() {
            const drive = (id, points, width, duration) => {
              this.textures.addImage("vehicle" + id, sprites[id]);
              const curve = new Phaser.Curves.Spline(
                points.map((p) => new Phaser.Math.Vector2(p[0] * 2, p[1] * 2)),
              );
              const car = this.add
                .image(0, 0, "vehicle" + id)
                .setOrigin(0.5, 0.84);
              car.setScale(width / car.width);
              const progress = { t: 0 };
              this.tweens.add({
                targets: progress,
                t: 1,
                duration,
                repeat: -1,
                onUpdate: () => {
                  const p = curve.getPointAt(progress.t),
                    a = curve.getTangentAt(progress.t);
                  car
                    .setPosition(p.x, p.y)
                    .setRotation(Math.atan2(a.y, a.x) - (id ? Math.PI : 0));
                },
              });
            };
            drive(
              0,
              [
                [-20, 170],
                [45, 193],
                [140, 205],
                [230, 197],
                [273, 186],
                [330, 195],
                [422, 199],
                [510, 192],
                [599, 202],
                [710, 195],
                [820, 170],
              ],
              44,
              24000,
            );
            drive(
              1,
              [
                [820, 327],
                [723, 355],
                [630, 361],
                [501, 342],
                [415, 358],
                [339, 353],
                [291, 338],
              ],
              61,
              21000,
            );
          },
        },
      }),
  )
  .catch(() => tell("تعذر تحميل المركبات"));

function creativeSeconds() {
  return state.until ? Math.max(0, Math.ceil((state.until-Date.now())/1000)) : (state.left ?? 300);
}
function stopCreative() {
  state.left=creativeSeconds();
  state.until=0;
}
function creative(){
  const seconds=creativeSeconds();
  screenArea.innerHTML=panel(`<div class="create">
    <img src="assets/irrigation/engineer.png" alt="المهندسة">
    <div><h1>ابتكري محطتك</h1>
    <p>١ · اختَرن خدمة للحي واكتبن جدولًا بأربع مُدْخَلَات.</p>
    <p>٢ · اخترن عامل ضرب سرّيًا وغيّرن مُخْرَجَة واحدة.</p>
    <p>٣ · تبادلن البطاقات وصحّحن الخطأ بجملة ضرب.</p>
    <b id="countdown" dir="ltr">${digit(teacherTime(seconds))}</b>
    <p id="phase"></p>
    ${row(btn(state.until?"إيقاف":seconds===300?"بدء التحدي":seconds?"متابعة":"جولة جديدة","count","go")+btn("إعادة","restart")+home)}
    </div></div>`);
  creativeTick();
}
function creativeTick(){
  if(state.until && !creativeSeconds()){
    stopCreative(); save();
    if(view==="create") return creative();
  }
  if(view!=="create") return;
  const n=creativeSeconds();
  $("#countdown").textContent=digit(teacherTime(n));
  $("#phase").textContent=n>120?"٣ دقائق للتصميم ثم دقيقتان للمراجعة":n?"تبادلن البطاقات الآن مع المجموعة المجاورة":"انتهى الوقت. كيف تحققتن من الحل؟";
}
setInterval(creativeTick,250);
