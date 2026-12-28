// Store first responses and reserve missing scores for unfinished assessments.
function assessmentPercent(records) {
  if (!records || records.length !== 3) return null;
  return (100 * records.filter((r) => r.correct).length) / 3;
}

function learningResults(group) {
  const pre = assessmentPercent(group.pre);
  const post = assessmentPercent(group.post);
  return [pre, post, pre === null || post === null ? null : post - pre].map(
    (value) => (value === null ? null : Number(value.toFixed(1))),
  );
}

function assessmentItems(team, post) {
  // Two parallel forms. Each skill has its own table and multiplier.
  const factors = [2, 3, 4, 5, 6, 7];
  const k = (offset) =>
    factors[(team + offset + Number(post)) % factors.length];
  const [a, b, c] = [k(0), k(2), k(4)];
  const x = post ? 5 : 4;
  const fault = 2 + ((team + Number(post)) % 3);
  const inputs = [1, 2, 3, 4];
  const corrections = [
    fault,
    fault === 4 ? 1 : fault + 1,
    fault === 2 ? 1 : fault - 1,
  ];
  return [
    {
      title: "ما قاعدة الضرب التي تصف الجدول؟",
      inputs: [1, 2, 3],
      outputs: [a, 2 * a, 3 * a],
      choices: [a, a + 1, a - 1].map((n) => "الضرب في " + digit(n)),
    },
    {
      title: "ما المُخْرَجَة المفقودة في هذا الجدول؟",
      inputs: [1, 2, 3, x],
      outputs: [b, 2 * b, 3 * b, "؟"],
      choices: [b * x, b * (x - 1), b * (x + 1)].map((n) => digit(n)),
    },
    {
      title: "أيّ مُدْخَلَة لها مُخْرَجَة خاطئة؟ اختاري التصحيح.",
      inputs,
      outputs: inputs.map((n) => n * c + (n === fault ? 1 : 0)),
      choices: corrections.map(
        (n) => "المُدْخَلَة " + digit(n) + " ومُخْرَجَتها " + digit(n * c),
      ),
    },
  ].map((item, skill) => {
    const correct = (team + skill + Number(post)) % 3;
    const [answer, ...others] = item.choices;
    others.splice(correct, 0, answer);
    return { ...item, choices: others, correct };
  });
}

function teacherButton(action, label, style = "") {
  return `<button data-t="${action}" class="${style}">${label}</button>`;
}

function teacherScreen(html, onSelect) {
  screenArea.innerHTML = '<div class="faculty">' + html + "</div>";
  const panel = screenArea.querySelector(".faculty");
  panel.onclick = (e) => {
    e.stopPropagation();
    const key = e.target.closest("[data-t]")?.dataset.t;
    if (key) onSelect(key);
  };
}

function assess(post = false) {
  const team = state.team;
  const group = state.groups[team];
  const key = post ? "post" : "pre";
  const responses = group[key] || [];
  if (responses.length >= 3 || (post ? group.step !== 5 : group.step !== 0))
    return teacher();
  const item = assessmentItems(team, post)[responses.length];
  const tr = (label, values) =>
    "<tr><th>" +
    label +
    "</th>" +
    values.map((n) => "<td>" + digit(n) + "</td>").join("") +
    "</tr>";
  teacherScreen(
    `
    <h1>التقويم ${post ? "البعدي" : "القبلي"} · المجموعة ${digit(team + 1)}</h1>
    <p>السؤال ${digit(responses.length + 1)} من ٣ · اتفقن على إجابة واحدة، ستُسجّل أول محاولة.</p>
    <h2>${item.title}</h2>
    <table>${tr("المدخلات", item.inputs)}${tr("المخرجات", item.outputs)}</table>
    <div class="row">${item.choices.map((choice, i) => teacherButton("answer" + i, choice, "go")).join("")}</div>
    ${teacherButton("back", "عودة إلى لوحة المعلمة")}
    `,
    (action) => {
      if (action === "back") return teacher();
      const choice = Number(action.slice(6));
      group[key] = [
        ...responses,
        { choice: item.choices[choice], correct: choice === item.correct },
      ];
      save();
      assess(post);
    },
  );
}

function teacherTime(seconds) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

function teacherTable(printing = false) {
  const heads = [
    "المجموعة",
    "المهمات",
    "صحيحة",
    "خاطئة",
    "المحاولات",
    "تلميحات",
    "الزمن",
    "النجوم",
    "قبلي",
    "بعدي",
    "الفرق",
  ];
  const rows = state.groups.map((g, i) => {
    const [pre, post, change] = learningResults(g);
    const cell = (key, value, allowed) => {
      if (value !== null) return digit(value) + "٪";
      if (printing || !allowed) return g[key]?.length ? "ناقص" : "—";
      return teacherButton(key + i, g[key]?.length ? "تابعي" : "ابدئي");
    };
    return `<tr>
      <td>${printing ? digit(i + 1) : teacherButton("stage" + i, "فتح " + digit(i + 1), state.team === i ? "go" : "")}</td>
      <td>${digit(g.step)} من ٥ ${g.step===5?(g.hints?"بتلميح":"مستقل"):""}</td>
      <td>${digit(g.correct)}</td><td>${digit(g.wrong)}</td>
      <td>${digit(g.correct + g.wrong)}</td><td>${digit(g.hints)}</td>
      <td><bdi dir="ltr">${digit(teacherTime(g.seconds))}</bdi></td>
      <td>${digit(g.stars)}</td>
      <td>${cell("pre", pre, g.step === 0)}</td><td>${cell("post", post, g.step === 5)}</td>
      <td><bdi dir="ltr">${change === null ? "—" : (change > 0 ? "+" : "") + digit(change)}</bdi></td>
    </tr>`;
  });
  return (
    '<table class="monitor"><thead><tr>' +
    heads.map((h) => "<th>" + h + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows.join("") +
    "</tbody></table>"
  );
}

function teacher() {
  teacherScreen(
    `
    <div class="row"><h1>لوحة المعلمة</h1>
      ${teacherButton("map", "الخريطة")}
      ${teacherButton("reset", "إعادة ضبط الحصة", "caution")}</div>
    <p>القبلي والبعدي هنا تدريب جماعي اختياري فقط. لقياس الأثر استخدمي بطاقات الطالبات الورقية.</p>
    ${teacherTable()}
    <p>المشاركة من ٥ أدوار · الزمن بالدقائق والثواني · الفرق بالنقاط المئوية</p>
    <div class="row">
      ${teacherButton("csv", "تصدير النتائج CSV", "go")}
      ${teacherButton("report", "طباعة التقرير")}
      ${teacherButton("cards", "٣٠ بطاقة فردية")}
      ${teacherButton("create","ابتكري محطتك")}
      ${state.groups.some((g) => g.step === 5) ? teacherButton("certs", "شهادات الإنجاز") : ""}
    </div>`,
    (action) => {
      if (action === "csv") return exportCSV();
      if (["report", "cards", "certs"].includes(action))
        return printReport(action);
      if (action.startsWith("stage")) return openStage(Number(action.slice(5)));
      if (action.startsWith("pre") || action.startsWith("post")) {
        state.team = Number(action.slice(-1));
        save();
        go("teacher");
        return assess(action.startsWith("post"));
      }
      go(action);
    },
  );
}

function exportCSV() {
  const skills = ["اكتشاف القاعدة", "إيجاد المُخْرَجَة", "تصحيح الخطأ"];
  const headers = [
    "المجموعة",
    "المهمات المنجزة",
    "الصحيحة",
    "الخاطئة",
    "المحاولات",
    "التلميحات",
    "الثواني",
    "النجوم",
    "القبلي ٪",
    "البعدي ٪",
    "الفرق بالنقاط المئوية",
  ];
  for (const form of ["قبلي", "بعدي"])
    for (const skill of skills) headers.push(form + " " + skill, "الدرجة من ١");
  const rows = state.groups.map((g, i) => {
    const values = [
      i + 1,
      g.step,
      g.correct,
      g.wrong,
      g.correct + g.wrong,
      g.hints,
      g.seconds,
      g.stars,
      ...learningResults(g),
    ];
    for (const records of [g.pre, g.post])
      for (let j = 0; j < 3; j++) {
        const r = records?.[j];
        values.push(r?.choice, r ? Number(r.correct) : null);
      }
    return values;
  });
  const csv = [headers, ...rows]
    .map((row) =>
      row
        .map((v) => '"' + String(v ?? "").replaceAll('"', '""') + '"')
        .join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "smart-city-results.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function individualCards() {
  // Two anonymous cards per A4 sheet. The teacher can fold the second form away.
  const questions = (
    post, i,
  ) => `<div class="paper-form"><h3>بطاقة ${digit(i+1)} · التقويم ${post ? "البعدي" : "القبلي"}</h3>
    <p>١. ما قاعدة الضرب؟</p>
    <p>المدخلات ١، ٢، ٣ · المخرجات ${post ? "٥، ١٠، ١٥" : "٤، ٨، ١٢"}</p>
    <p>القاعدة ..................................</p>
    <p>٢. إذا كانت القاعدة الضرب في ${post ? "٤" : "٥"}، فما مُخْرَجَة المُدْخَلَة ٦؟ ............</p>
    <p>٣. المدخلات ١، ٢، ٣، ٤</p>
    <p>المخرجات ${post ? "٧، ١٤، ٢١، ٢٩" : "٦، ١٢، ١٩، ٢٤"}</p>
    <p>المُدْخَلَة المقابلة للخطأ ....... والصواب .......</p>
    <p>٤. كيف عرفتِ التصحيح؟ ................</p><p>الدرجة الفردية ........ من ٤</p></div>`;
  return Array.from(
    { length: 30 },
    (_, i) => `<article class="paper-card">
    <h2>إنقاذ المدينة الذكية · بطاقة فردية ${digit(i + 1)}</h2>
    <div>${questions(false,i)}${questions(true,i)}</div></article>`,
  ).join("");
}

function printReport(type = "report") {
  document.getElementById("paper")?.remove();
  const paper = document.createElement("div");
  paper.id = "paper";
  if (type === "cards") paper.innerHTML = individualCards();
  else if (type === "certs")
    paper.innerHTML = state.groups
      .map((g, i) =>
        g.step !== 5
          ? ""
          : `
    <article class="certificate">
      <h2>الابتدائية الثامنة بمكة المكرمة</h2>
      <h1>شهادة إنجاز</h1>
      <h2>للمهندسات المبدعات في المجموعة ${digit(i + 1)}</h2>
      <p>تقديرًا لتعاونكن في تطبيق جداول الدوال باستخدام الضرب وإتمام المهمات الخمس ضمن مشروع إنقاذ المدينة الذكية.</p>
      <p>مسابقة المعلم المبتكر ٢٠٢٧</p>
      <p>المعلمة حسناء ناصر الحارثي</p><p>مديرة المدرسة نجلاء دشين العتيبي</p>
    </article>`,
      )
      .join("");
  else
    paper.innerHTML = `<h1>إنقاذ المدينة الذكية · نتائج المجموعات</h1>
    <p>الصف الخامس الابتدائي · جداول الدوال باستخدام الضرب</p>
    ${teacherTable(true)}
    <p>الزمن بالدقائق والثواني. الفرق هو النتيجة البعدية ناقص القبلية بالنقاط المئوية، ويُحسب قبل التقريب.</p>
    <p>الشرطة تعني عدم وجود إجابات مسجلة. لا تُحتسب النتيجة الناقصة صفرًا.</p>
    <p>هذه نتائج جماعية. استخدمي البطاقات الورقية لقياس التحسن الفردي.</p>
    <p>إعداد وتنفيذ المعلمة حسناء ناصر الحارثي · الابتدائية الثامنة بمكة المكرمة</p>`;
  document.body.append(paper);
  window.print();
}
