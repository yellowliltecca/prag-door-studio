"use strict";

const collection = [
  { id: "oak", name: "Линия", finish: "Натуральный дуб", type: "veneer", price: 32900, stage: "interior-oak", description: "Светлый дуб с рифлёной вставкой и прямой латунной ручкой." },
  { id: "ivory", name: "Арка", finish: "Слоновая кость", type: "enamel", price: 28900, stage: "interior-ivory", description: "Двойной арочный профиль, эмаль цвета слоновой кости и длинная латунная ручка." },
  { id: "walnut", name: "Грань", finish: "Тёплый орех", type: "veneer", price: 36900, stage: "hero", description: "Ореховый шпон с симметричным диагональным рисунком и латунной ручкой." },
  { id: "olive", name: "Тень", finish: "Оливковая эмаль", type: "enamel", price: 30900, stage: "interior-olive", description: "Глубокий оливковый оттенок и матовая поверхность. Вертикальные каннелюры и длинная латунная ручка." },
  { id: "linen", name: "Контур", finish: "Серый лён", type: "hidden", price: 38900, description: "Полотно спокойного серо-бежевого оттенка со скрытым коробом и петлями. Подходит для установки в одной плоскости со стеной." },
  { id: "espresso", name: "Рельеф", finish: "Тёмный дуб", type: "veneer", price: 39900, description: "Тёмный дуб, овальная фрезеровка и латунная ручка-кольцо." },
  {"id": "lagoon", "name": "Лагуна", "finish": "Глубокая бирюза", "type": "enamel", "price": 31500, "description": "Тёмно-бирюзовая эмаль, вертикальное рифление и плавная линия фрезеровки."},
  {"id": "wine", "name": "Камея", "finish": "Винная эмаль", "type": "enamel", "price": 32400, "description": "Винный оттенок, овальный медальон и ручка-кольцо."},
  {"id": "sky", "name": "Небо", "finish": "Пыльно-голубой", "type": "hidden", "price": 33300, "description": "Матовая голубая эмаль с пересечением вертикальной и диагональных линий."},
  {"id": "clay", "name": "Терра", "finish": "Терракота", "type": "enamel", "price": 34200, "description": "Тёплая терракотовая эмаль, арочное обрамление и латунная ручка."},
  {"id": "graphite", "name": "Штрих", "finish": "Синий графит", "type": "enamel", "price": 35100, "description": "Графитово-синяя дверь с узкой полосой каннелюр и парными вертикальными линиями."},
  {"id": "sage", "name": "Ива", "finish": "Светлый шалфей", "type": "hidden", "price": 36000, "description": "Светлая шалфейная эмаль с асимметричным диагональным рисунком."}
];
const byId = new Map(collection.map(door => [door.id, door]));
const types = { veneer: "Шпон", enamel: "Эмаль", hidden: "Скрытый короб" };
const formatPrice = new Intl.NumberFormat("ru-RU", { style:"currency", currency:"RUB", maximumFractionDigits:0 });
const asset = id => 'assets/' + id + '.svg';
const price = value => formatPrice.format(value);
const get = id => document.getElementById(id);
const stageImage = get("stage-image");
const stageName = get("stage-name");
const thumbnails = get("thumbnails");
const products = get("products");
const filters = get("filters");
const productDialog = get("product-dialog");
const bagDialog = get("bag-dialog");
const bagItems = get("bag-items");
const storageKey = "prag-selection-v1";

let selected = byId.get("walnut");
let filter = "all";
let toastTimer;
let saved = new Set();

try {
  const items = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (Array.isArray(items)) saved = new Set(items.filter(id => byId.has(id)));
} catch {
  // The selection still works in memory when browser storage is unavailable.
}

function renderCatalog() {
  const cards = collection.filter(door => filter === "all" || door.type === filter);
  products.innerHTML = cards.map(door => `
    <article class="product">
      <button class="product-photo" type="button" data-product="${door.id}" aria-label="Подробнее о модели «${door.name}»">
        <img src="${asset(door.id)}" alt="${door.finish}" loading="lazy">
        <span class="photo-plus" aria-hidden="true">+</span>
      </button>
      <div class="product-meta">
        <div><h3>${door.name}</h3><p>${door.finish}</p></div>
        <strong>от ${price(door.price)}</strong>
      </div>
    </article>`).join("");
}

function updateCount() {
  document.querySelector(".count").textContent = saved.size;
  document.querySelector(".bag").setAttribute("aria-label", "Открыть подборку (" + saved.size + ")");
}

function saveSelection() {
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
  } catch {
    // Keep the current selection usable without localStorage.
  }
  updateCount();
}

function notify(message) {
  const toast = get("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function showProduct(door) {
  get("product-details").innerHTML = `
    <img src="${asset(door.id)}" alt="${door.finish}">
    <div class="detail-copy">
      <p class="kicker"><span></span> ${types[door.type]}</p>
      <h2 id="product-title">${door.name}</h2>
      <p>${door.description}</p>
      <strong>от ${price(door.price)}</strong>
      <button class="button" type="button" data-add="${door.id}">${saved.has(door.id) ? "В подборке" : "Добавить в подборку"}</button>
    </div>`;
  productDialog.showModal();
}

function renderBag() {
  const doors = [...saved].map(id => byId.get(id));
  bagItems.innerHTML = doors.length ? doors.map(door => `
    <div class="bag-item">
      <img src="${asset(door.id)}" alt="">
      <div><strong>${door.name}</strong><small>${door.finish} · от ${price(door.price)}</small></div>
      <button type="button" data-remove="${door.id}" aria-label="Убрать «${door.name}»">Убрать</button>
    </div>`).join("") : "<p>В подборке пока пусто. Откройте модель в каталоге и добавьте её сюда.</p>";
  get("bag-footer").hidden = !doors.length;
  get("total").textContent = price(doors.reduce((sum, door) => sum + door.price, 0));
}

function downloadBag() {
  const doors = [...saved].map(id => byId.get(id));
  if (!doors.length) return;
  const lines = ["ПРАГ — подборка дверей", "", ...doors.map(door => door.name + " · " + door.finish + " · от " + price(door.price)),
    "", "Ориентировочная сумма: " + price(doors.reduce((sum, door) => sum + door.price, 0)),
    "Модели и цены приведены для примера."];
  const file = new Blob(["\uFEFF" + lines.join("\r\n")], { type:"text/plain;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "prag-podborka.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const row = document.querySelector(".door-line");
const order = ["olive","espresso","ivory","sky","walnut","clay","oak","lagoon","wine","linen","graphite","sage"].map(id => byId.get(id));
row.classList.add("intro"); setTimeout(() => row.classList.remove("intro"), 1550);
let current = 2;
let timer;
let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
row.innerHTML = order.map((door,i) => `<button type="button" style="--i:${i}" aria-label="${door.name}, ${door.finish}" aria-pressed="${i===current}"><span class="door-frame"><img src="${asset(door.id)}" alt=""></span><span class="door-tag">Подробнее</span></button>`).join("");
function activate(index) {
  const before = new Map(Array.from(row.children, button => [button, button.getBoundingClientRect().left]));
  const moving = index !== current && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  current = index;
  const middle = Math.floor(order.length / 2);
  Array.from(row.children).forEach((button,i) => {
    const slot = (i - index + middle + order.length) % order.length;
    button.style.order = slot;
    button.hidden = slot === 0;
    button.tabIndex = i === index ? 0 : -1;
    button.setAttribute("aria-pressed",String(i===index));
  });
  if (moving) {
    for (const button of row.children) {
      const shift = before.get(button) - button.getBoundingClientRect().left;
      if (!button.hidden && Math.abs(shift) < innerWidth * .35 && Math.abs(shift) > 2) {
        button.animate([{translate: shift + "px 0"}, {translate:"0 0"}], {duration:640,easing:"cubic-bezier(.22,.7,.2,1)"});
      }
    }
  }
  get("position").textContent = (index+1) + " / " + order.length;
  get("live-name").textContent = order[index].name;
  get("live-finish").textContent = order[index].finish;
}
function schedule() {
  clearTimeout(timer);
  get("playback").textContent = playing ? "Ⅱ" : "▷";
  get("playback").setAttribute("aria-label",playing ? "Приостановить смену моделей" : "Продолжить смену моделей");
  if (playing) timer = setTimeout(() => { if (!document.hidden && !document.querySelector("dialog[open]") && !row.contains(document.activeElement)) activate((current+1)%order.length); schedule(); },3500);
}
row.addEventListener("click",event => {
  const index = Array.from(row.children).indexOf(event.target.closest("button"));
  if (index<0) return;
  playing=false;
  schedule();
  if (index===current) showProduct(order[index]);
  else activate(index);
});
row.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step) return;
  event.preventDefault();
  playing = false;
  activate((current + step + order.length) % order.length);
  row.children[current].focus({ preventScroll: true });
  schedule();
});
activate(current);
for (const button of document.querySelectorAll("[data-step]")) {
  button.onclick = () => {
    playing = false;
    activate((current + Number(button.dataset.step) + order.length) % order.length);
    schedule();
  };
}
get("playback").onclick = () => { playing=!playing; schedule(); };
schedule();
filters.addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (!button || filter === button.dataset.filter) return;
  filter = button.dataset.filter;
  for (const candidate of filters.querySelectorAll("button")) {
    candidate.setAttribute("aria-pressed", String(candidate === button));
  }
  renderCatalog();
});
products.addEventListener("click", event => {
  const button = event.target.closest("[data-product]");
  if (button) showProduct(byId.get(button.dataset.product));
});
productDialog.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const door = byId.get(button.dataset.add);
  if (saved.has(door.id)) {
    productDialog.close();
    renderBag();
    bagDialog.showModal();
    return;
  }
  saved.add(door.id);
  saveSelection();
  productDialog.close();
  notify("«" + door.name + "» добавлена в подборку");
});
for (const button of document.querySelectorAll("[data-bag]")) {
  button.addEventListener("click", () => {
    renderBag();
    bagDialog.showModal();
  });
}
bagItems.addEventListener("click", event => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  saved.delete(button.dataset.remove);
  saveSelection();
  renderBag();
  (bagItems.querySelector("[data-remove]") || bagDialog.querySelector("[data-close]")).focus();
});
for (const dialog of [productDialog, bagDialog]) {
  dialog.addEventListener("click", event => {
    if (event.target === dialog || event.target.closest("[data-close]")) dialog.close();
  });
}
get("download").addEventListener("click", downloadBag);

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add("visible");
    reveal.unobserve(entry.target);
  }
}, { threshold:.12 });
for (const element of document.querySelectorAll("[data-reveal]")) {
  element.classList.add("pending-reveal");
  reveal.observe(element);
}


updateCount();
renderCatalog();



document.querySelector(".rooms-wall").addEventListener("click", event => {
  const card = event.target.closest("[data-room]");
  if (card) showProduct(byId.get(card.dataset.room));
});

