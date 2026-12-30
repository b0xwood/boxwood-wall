(() => {
  "use strict";
  const $ = selector => document.querySelector(".diary " + selector);
  const node = (tag, text = "") => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };
  const wall = document.querySelector(".diary");
  const presets = JSON.parse(wall.dataset.presets);
  const look = JSON.parse(wall.dataset.look);
  const pick = (items, name) => items.find(item => item.name === name) || items[0];
  const font = pick(presets.fonts, look.font);
  if (font.name === "汇文明朝体") {
    const sheet = document.createElement("link");
    sheet.rel = "stylesheet";
    sheet.href = "https://fontsapi.zeoseven.com/256/main/result.css";
    document.head.append(sheet);
  }
  wall.style.fontFamily = font.family.join(", ");
  pick(presets.palettes, look.palette).colors.forEach((color, i) =>
    wall.style.setProperty("--cell" + (i + 1), color));
  if (/^#[a-f0-9]{6}$/i.test(look.ink)) {
    wall.style.setProperty("--chosen", look.ink);
    wall.classList.add("custom-ink");
  }
  const first = "2027-01-01";
  const today = new Intl.DateTimeFormat("sv-SE", {timeZone:"Asia/Shanghai"}).format(new Date());
  const stamp = iso => Date.parse(iso + "T00:00:00Z");
  const day = 86400000;
  const iso = time => new Date(time).toISOString().slice(0, 10);
  const weekday = time => (new Date(time).getUTCDay() + 6) % 7;
  const pad = n => String(n).padStart(2, "0");
  const types = {movie:"电影", horror:"恐怖片", book:"书籍"};
  const entries = JSON.parse(document.querySelector(".diary").dataset.records)
    .filter(r => r.date >= first && r.date <= today)
    .sort((a,b) => b.date.localeCompare(a.date));
  const grid = $(".day-grid");
  const scroll = $(".day-scroll");
  const jump = $("#jump-month");
  const maxYear = Math.max(2027, Number(today.slice(0,4)));
  let selection = today < first ? first : today;
  let filter = "all", list = false;
  let filtered, annual, byDay;

  function showNotes() {
    const notes = $("#notes");
    notes.replaceChildren();
    const rows = list ? annual : byDay.get(selection) || [];
    const date = new Date(stamp(selection));
    const label = (date.getUTCMonth()+1) + " 月 " + date.getUTCDate() + " 日 · 周" + "一二三四五六日"[weekday(date)];
    $("#notes-title").textContent = list ? "最近记录" : label;
    $("#notes-switch").textContent = list ? "返回当天" : "最近记录";
    if (!rows.length) {
      notes.append(node("p", today < first ? "从 2027 年 1 月 1 日开始记录。" :
        list ? "这一年还没有相关记录。" : "这一天还没有相关记录。"));
    }
    for (const r of rows) {
      const item = node("article");
      const heading = node("h3", "《" + r.title + "》");
      if (list) {
        const link = node("button", r.date.slice(5));
        link.onclick = () => select(r.date, true);
        heading.prepend(link);
      }
      heading.append(node("small", types[r.type]));
      item.append(heading);
      if (r.review) item.append(node("p", r.review));
      notes.append(item);
    }
  }

  function select(value, reveal = false) {
    const target = grid.querySelector('[data-date="' + value + '"]');
    if (!target) return;
    const old = grid.querySelector('[aria-pressed="true"]');
    if (old) {
      old.setAttribute("aria-pressed", "false");
      old.tabIndex = -1;
    }
    selection = value;
    list = false;
    target.tabIndex = 0;
    target.setAttribute("aria-pressed", "true");
    jump.value = value.slice(5,7);
    if (reveal) {
      const x = target.getBoundingClientRect().left - scroll.getBoundingClientRect().left;
      if (x < 30 || x > scroll.clientWidth - 24) scroll.scrollLeft += x - 40;
    }

    const monday = stamp(value) - weekday(stamp(value)) * day;
    const from = iso(monday), to = iso(monday + 6*day);
    const week = filtered.filter(r => r.date >= from && r.date <= to);
    const month = annual.filter(r => r.date.slice(0,7) === value.slice(0,7));
    const stats = $(".stats");
    stats.replaceChildren();
    for (const [label, rows, period] of [
      ["当周", week, from + " — " + to], ["当月", month, value.slice(0,7)], ["全年", annual, value.slice(0,4)]
    ]) {
      const cell = node("div");
      cell.title = period;
      const books = rows.filter(r => r.type === "book").length;
      const summary = filter === "all" ? (rows.length-books) + " 部 · " + books + " 本" :
        rows.length + (filter === "book" ? " 本" : " 部");
      cell.append(node("span", label), node("b", rows.length), node("small", summary));
      stats.append(cell);
    }
    showNotes();
  }

  function draw() {
    const year = Number(selection.slice(0,4));
    $("#wall-year").textContent = year;
    $("#prev-year").disabled = year <= 2027;
    $("#next-year").disabled = year >= maxYear;
    filtered = entries.filter(r => filter === "all" || filter === r.type ||
      (filter === "movie" && r.type === "horror"));
    annual = filtered.filter(r => r.date.startsWith(year + "-"));
    byDay = new Map();
    for (const r of annual) {
      if (!byDay.has(r.date)) byDay.set(r.date, []);
      byDay.get(r.date).push(r);
    }
    $("#wall-days").textContent = "已记录 " + byDay.size + " 天";
    const start = Date.UTC(year,0,1), end = Date.UTC(year+1,0,1);
    const offset = weekday(start);
    grid.replaceChildren();
    grid.style.setProperty("--weeks", Math.ceil(((end-start)/day + offset)/7));
    const place = (el,col,row) => {
      el.style.gridColumn = col;
      el.style.gridRow = row;
      grid.append(el);
    };
    for (const i of [0,2,4,6]) {
      const label = node("span", "一二三四五六日"[i]);
      label.className = "weekday";
      place(label,1,i+2);
    }
    for (let time=start; time<end; time+=day) {
      const date = iso(time);
      const col = Math.floor(((time-start)/day + offset)/7) + 2;
      if (date.endsWith("-01")) place(node("span", Number(date.slice(5,7)) + "月"),col + " / span 3",1);
      const rows = byDay.get(date) || [];
      const button = node("button");
      button.dataset.n = Math.min(rows.length,3);
      button.dataset.date = date;
      button.title = date + (rows.length ? " · " + rows.map(r => "《" + r.title + "》").join(" ") : "");
      button.setAttribute("aria-label",button.title);
      button.tabIndex = -1;
      button.onclick = () => select(date);
      place(button,col,weekday(time)+2);
    }
    select(selection,true);
  }

  grid.onkeydown = e => {
    const delta = {ArrowUp:-1,ArrowDown:1,ArrowLeft:-7,ArrowRight:7}[e.key];
    if (!delta) return;
    e.preventDefault();
    select(iso(stamp(selection) + delta*day),true);
    grid.querySelector("[tabindex='0']").focus({preventScroll:true});
  };
  for (const button of document.querySelectorAll(".diary [data-type]")) {
    button.onclick = () => {
      $(".tabs [aria-pressed=true]").setAttribute("aria-pressed","false");
      button.setAttribute("aria-pressed","true");
      filter = button.dataset.type;
      draw();
    };
  }
  for (let n=1;n<=12;n++) jump.add(new Option(n + "月", pad(n)));
  jump.onchange = () => select(selection.slice(0,5) + jump.value + "-01",true);
  function changeYear(delta) {
    const year = Number(selection.slice(0,4)) + delta;
    selection = year === maxYear && today >= first ? today : year + "-12-31";
    draw();
  }
  $("#prev-year").onclick = () => changeYear(-1);
  $("#next-year").onclick = () => changeYear(1);
  $("#notes-switch").onclick = () => { list = !list; showNotes(); };
  draw();
})();
