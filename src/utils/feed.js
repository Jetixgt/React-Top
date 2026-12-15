// темы постов: по ним работает фильтр ленты
export const TOPICS = ["Учёба", "Вопрос", "Событие", "Оффтоп"];

export const POST_LIMIT = 500;

function plural(n, one, few, many) {
  const abs = n % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

// "только что", "5 минут назад", "вчера", "12 декабря"
export function timeAgo(timestamp, now = Date.now()) {
  const minutes = Math.floor((now - timestamp) / 60000);
  if (minutes < 1) return "только что";
  if (minutes < 60) return `${minutes} ${plural(minutes, "минуту", "минуты", "минут")} назад`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${plural(hours, "час", "часа", "часов")} назад`;
  if (hours < 48) return "вчера";
  return new Date(timestamp).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
}

export function likesText(n) {
  return `${n} ${plural(n, "отметка", "отметки", "отметок")}`;
}

// расписание звонков колледжа: начало и конец каждой пары
export const BELLS = [
  ["09:00", "10:30"],
  ["10:40", "12:10"],
  ["12:40", "14:10"],
  ["14:20", "15:50"],
  ["16:00", "17:30"],
  ["17:40", "19:10"],
];

function toMinutes(time) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

// что сейчас: пара, перемена или учёба закончилась, и сколько секунд до звонка
export function bellState(date = new Date()) {
  const day = date.getDay();
  if (day === 0) return { kind: "off", title: "Сегодня выходной" };

  const seconds = date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();

  for (let i = 0; i < BELLS.length; i++) {
    const start = toMinutes(BELLS[i][0]) * 60;
    const end = toMinutes(BELLS[i][1]) * 60;
    if (seconds < start) {
      return {
        kind: i === 0 ? "before" : "break",
        title: i === 0 ? "До первой пары" : "Перемена",
        caption: `${i + 1}-я пара в ${BELLS[i][0]}`,
        left: start - seconds,
        total: i === 0 ? null : start - toMinutes(BELLS[i - 1][1]) * 60,
        pair: i + 1,
      };
    }
    if (seconds < end) {
      return {
        kind: "lesson",
        title: `Идёт ${i + 1}-я пара`,
        caption: `звонок в ${BELLS[i][1]}`,
        left: end - seconds,
        total: end - start,
        pair: i + 1,
      };
    }
  }
  return { kind: "off", title: "Пары закончились", caption: "завтра первая в 09:00" };
}

export function formatLeft(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
