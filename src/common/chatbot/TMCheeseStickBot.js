/**
 * Trợ lý "Phô Mai Que": tìm trong bộ hội thoại câu hỏi giống câu người dùng gõ
 * nhất (TF-IDF cosine trên từ và cặp từ đã bỏ dấu). Chạy hoàn toàn ở trình
 * duyệt, không gọi server.
 */
// dưới ngưỡng này coi như không hiểu câu hỏi
const MIN_SCORE = 0.5;

// từ đệm không mang nghĩa (đã bỏ dấu)
const FILLERS = new Set(
  "be oi a ak nha nhe nhi vay the do di voi giup minh tui toi em cho hoi xiu tro ly muon biet chuyen lam nao de tool cong cu".split(
    " ",
  ),
);

const FALLBACKS = [
  "Hic, câu này Phô Mai Que chưa được học. Bạn hỏi em về các tool nha, ví dụ “OTP dùng sao” 🧀",
  "Em nghe chưa ra á. Bạn gõ tên tool kèm câu hỏi giúp em, như “DuckDB là gì” nha~",
  "Ui ngoài tầm kéo sợi của em rồi. Em chỉ rành bộ tool của anh Tô Mạnh thôi ạ 🧀",
];

let indexPromise = null;

// các kiểu hỏi cách dùng quy về cùng 1 cụm (đã bỏ dấu)
const HOW_TO =
  /\b(?:dung )?(?:lam sao(?: de)?|lam (?:the|cach) nao(?: de)?|(?:nhu )?the nao|huong dan(?: cach dung)?|cach dung|cach)\b/g;

function toTerms(text) {
  let words = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(HOW_TO, "dung sao")
    .split(/[^a-z0-9#]+/)
    .filter(Boolean);
  let meaningful = words.filter((word) => !FILLERS.has(word));
  if (meaningful.length) words = meaningful;
  let pairs = words.slice(1).map((word, i) => `${words[i]} ${word}`);
  return [...new Set([...words, ...pairs])];
}

async function buildIndex() {
  let { default: rows } = await import("./tmCheeseStickData.json");
  let documents = rows.map(([question]) => toTerms(question));
  let postings = new Map();
  documents.forEach((terms, id) => {
    for (let term of terms) {
      if (!postings.has(term)) postings.set(term, []);
      postings.get(term).push(id);
    }
  });
  let idf = (term) =>
    Math.log(1 + rows.length / (postings.get(term)?.length || 0.5));
  let norms = documents.map((terms) =>
    Math.hypot(...terms.map((term) => idf(term))),
  );
  return { rows, postings, idf, norms };
}

/**
 * Nạp dữ liệu 1 lần, lỗi thì lần sau thử lại
 */
export function loadCheeseStickBot() {
  indexPromise ??= buildIndex().catch((error) => {
    indexPromise = null;
    throw error;
  });
  return indexPromise;
}

export async function askCheeseStickBot(question) {
  let { rows, postings, idf, norms } = await loadCheeseStickBot();
  // bỏ cặp từ chưa từng gặp (người dùng đảo thứ tự), giữ từ lạ để trừ điểm
  let terms = toTerms(question).filter(
    (term) => postings.has(term) || !term.includes(" "),
  );
  let scores = new Map();
  for (let term of terms) {
    let weight = idf(term) ** 2;
    for (let id of postings.get(term) || []) {
      scores.set(id, (scores.get(id) || 0) + weight);
    }
  }
  let norm = Math.hypot(...terms.map((term) => idf(term)));
  let bestId = null;
  let bestScore = 0;
  for (let [id, dot] of scores) {
    let score = dot / (norm * norms[id]);
    if (score > bestScore) {
      bestId = id;
      bestScore = score;
    }
  }
  if (bestScore < MIN_SCORE) {
    return FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)];
  }
  return rows[bestId][1];
}
