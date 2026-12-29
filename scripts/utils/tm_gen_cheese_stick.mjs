/**
 * Sinh bộ hội thoại cho trợ lý "Phô Mai Que" ở màn hình welcome.
 * Chạy: node scripts/utils/tm_gen_cheese_stick.mjs
 * Sửa kiến thức ở TOPICS rồi chạy lại, đừng sửa tay file JSON.
 */
import { writeFileSync } from "node:fs";

const TOTAL = 10000;
const OUTPUT = new URL(
  "../../src/common/chatbot/tmCheeseStickData.json",
  import.meta.url,
);

// ─── Kiến thức ────────────────────────────────────────────────────────────────
let topics = [];
let add = (questions, answer) => topics.push({ questions, answer });

/**
 * 1 tool sinh ra 3 chủ đề: là gì, dùng sao, nằm ở đâu
 */
function tool(names, group, what, how) {
  let ask = (suffixes) =>
    names.flatMap((name) => suffixes.map((suffix) => `${name} ${suffix}`));
  let title = names[0];
  let place = group
    ? `trong nhóm "${group}" ở menu bên trái`
    : "ngay trên menu bên trái";
  add(ask(["là gì", "làm được gì", "dùng để làm gì"]), `${title}: ${what}`);
  add(ask(["dùng sao", "dùng như thế nào", "hướng dẫn cách dùng"]), how);
  add(ask(["ở đâu", "nằm chỗ nào", "mở kiểu gì"]), `${title} nằm ${place} đó.`);
}

let api = "Tích hợp API";
let db = "Cơ sở dữ liệu";
let remote = "Máy tính từ xa";
let encode = "Mã hóa giải mã";
let text = "Văn bản";
let json = "Xử lý JSON";
let sample = "Code mẫu";
let ai = "Tích hợp AI";
let needAgent = "Tool này cần tải và chạy Agent nha (menu Trợ giúp trên header).";

tool(["tool mã OTP", "OTP", "one time password", "mã xác thực 2 lớp"], "",
  "tạo mã OTP 6 số, tự đổi mỗi 30 giây, nhập được tài khoản từ Google Authenticator.",
  "Quét ảnh QR, dán link otpauth-migration:// hoặc nhập tay issuer, name, secret. Bấm vào mã là copy liền.");
tool(["API testing", "test API", "tool gọi API"], api,
  `gọi API vượt CORS và SSL, có collection, lịch sử, import từ Postman. ${needAgent}`,
  "Chọn method, nhập endpoint, header, body rồi bấm Gửi. Có sẵn lệnh curl thì bấm Nhập CURL cho lẹ.");
tool(["API mocking", "mock API", "giả lập API"], api,
  `dựng API giả khi không gọi ra ngoài được. ${needAgent}`,
  "Chọn method, nhập endpoint, khai request/response, bấm Save rồi copy CURL để gọi thử.");
tool(["Automation", "tự động hóa", "tool chạy script JavaScript"], api,
  `viết kịch bản JavaScript gọi API hàng loạt, đọc ghi file trên máy. ${needAgent}`,
  "Viết script trong editor, bấm Gửi để chạy, muốn xem gì thì return cái đó. Hàm bất đồng bộ nhớ await. Xem nút Tài liệu API Reference.");
tool(["PostgreSQL Query", "PostgreSQL", "Postgres", "truy vấn Postgres"], db,
  "kết nối và truy vấn PostgreSQL, có gợi ý SQL, lưu script, xem DDL.",
  "Thêm kết nối ở tab Kết nối bên phải, chọn kết nối ở header, gõ SQL rồi Ctrl+Enter.");
tool(["DuckDB Query", "DuckDB", "truy vấn file Excel CSV bằng SQL"], db,
  "nạp Excel, ODS, CSV, Parquet, JSON rồi truy vấn bằng SQL, chạy tại daemon cục bộ.",
  "Bấm Upload, mỗi file thành 1 bảng theo tên file, gõ SQL rồi Ctrl/Cmd + Enter.");
tool(["Dữ liệu ứng dụng", "App Data Miner", "xem dữ liệu app"], db,
  "truy vấn dữ liệu ứng dụng đang lưu ở Agent.",
  "Chọn nguồn Dữ liệu agent, gõ câu query rồi bấm Lấy dữ liệu (hoặc Ctrl+Enter).");
tool(["UltraViewer", "tool điều khiển máy UltraViewer"], remote,
  "điều khiển máy Windows đang mở UltraViewer ngay trên trình duyệt, có chat và đồng bộ clipboard.",
  "Lấy ID và mật khẩu trên máy đối tác, nhập vào khung Kết nối rồi bấm Kết nối. Nhớ chạy Agent nha.");
tool(["Window RDP", "RDP", "remote desktop", "điều khiển máy từ xa"], remote,
  "kết nối máy tính từ xa qua giao thức RDP ngay trên trình duyệt.",
  "Nhập host:port (ví dụ 192.168.1.1:3389), tài khoản, mật khẩu rồi Kết nối. Nhớ chạy Agent nha.");
tool(["Văn bản sang QR", "tạo mã QR", "tool tạo QR code"], encode,
  "biến văn bản thành 1 hoặc nhiều mã QR, có nén và đánh số thứ tự.",
  "Nhập văn bản, bấm Generate; bấm vào QR để copy hoặc Download All.");
tool(["Mã QR sang văn bản", "đọc mã QR", "quét QR code"], encode,
  "đọc nhiều ảnh QR rồi tự ghép lại thành văn bản.",
  "Upload ảnh QR, bấm Convert rồi Copy kết quả.");
tool(["Base64 sang ảnh", "giải mã base64 thành ảnh"], encode,
  "đổi chuỗi Base64 thành ảnh và tải về.",
  "Dán chuỗi có tiền tố data:image/...;base64, rồi bấm Convert, sau đó Download.");
tool(["Ảnh sang Base64", "mã hóa ảnh thành base64"], encode,
  "đổi file ảnh thành chuỗi Base64 để nhúng HTML/CSS hay gửi API.",
  "Chọn ảnh, xem trước rồi bấm Copy.");
tool(["Tạo mã Cimbar", "Cimbar encode", "gửi file qua màn hình"], encode,
  "biến văn bản hoặc file thành chuỗi mã màu động để máy khác quay lại, khỏi cần mạng.",
  "Chọn nguồn, chế độ, tốc độ rồi bấm Bắt đầu. Mã nhấp nháy mạnh, ai nhạy cảm ánh sáng đừng nhìn trực tiếp.");
tool(["Giải mã Cimbar", "Cimbar decode", "đọc video mã Cimbar"], encode,
  "lấy lại file gốc từ video quay màn hình mã Cimbar.",
  "Chọn video, để chế độ Tự động, chọn tốc độ lấy mẫu rồi bấm Giải mã. Xong nhớ so MD5.");
tool(["Văn bản trống", "trang nháp ghi chú", "blank text"], text,
  "một chỗ trống để dán và viết nháp.",
  "Mở ra là gõ luôn à.");
tool(["Văn bản Markdown", "markdown", "xem trước markdown"], text,
  "viết Markdown và xem trước.",
  "Gõ Markdown vào editor rồi xem phần preview.");
tool(["So sánh mã", "compare code", "xem diff 2 đoạn code", "so sánh code", "so sánh 2 đoạn code"], text,
  "so sánh khác biệt giữa 2 đoạn code, tô màu cú pháp nhiều ngôn ngữ.",
  "Dán 2 đoạn vào 2 bên, chọn ngôn ngữ, chọn xem song song hay từng dòng rồi so sánh.");
tool(["Định dạng mã", "format SQL", "code formatter"], text,
  "làm đẹp code SQL (PostgreSQL, MySQL).",
  "Chọn loại SQL, dán code rồi bấm Format.");
tool(["Nén văn bản", "giải nén text gzip", "text compress"], text,
  "nén và giải nén văn bản bằng Gzip, Deflate, Deflate Raw.",
  "Dán text, chọn thuật toán, bấm Compress; muốn giải thì Decompress.");
tool(["Xử lý văn bản", "xử lý text hàng loạt", "text manipulation"], text,
  "biến đổi nhiều dòng text theo mẫu.",
  "Mỗi dòng 1 item, đặt separator, dùng $0, $1 và .upper .lower .snake .trim rồi bấm Xử lý.");
tool(["Tạo văn bản", "lorem ipsum", "sinh text mẫu"], text,
  "tạo nhanh từ hoặc đoạn Lorem Ipsum để test.",
  "Chọn Word hoặc Paragraph, nhập số lượng rồi bấm Generate.");
tool(["JSON sang Postgres", "chuyển JSON thành SQL insert"], json,
  "sinh CREATE TABLE, DELETE, INSERT cho PostgreSQL từ JSON.",
  "Dán hoặc upload JSON, đặt schema, tên bảng, khóa chính rồi Chuyển đổi.");
tool(["JSON sang Excel", "xuất JSON ra file xlsx"], json,
  "xem JSON dạng bảng và xuất Excel.",
  "Dán JSON, bấm Chuyển đổi, rồi Copy cho Excel hoặc Tải file Excel.");
tool(["Excel sang JSON", "đọc file xlsx thành JSON"], json,
  "đổi file .xlsx, .xls thành JSON, đọc được nhiều sheet.",
  "Upload file, chọn sheet và định dạng, xem kết quả bên phải rồi tải về.");
tool(["JSON thành 1 dòng", "JSON to string", "escape JSON"], json,
  "đổi JSON thành chuỗi 1 dòng cho JavaScript, C#, Go, Python, Java, Raw.",
  "Dán JSON, chọn ngôn ngữ rồi Convert.");
tool(["JSON sang Model", "tạo class từ JSON"], json,
  "sinh class model C# hoặc Go từ JSON.",
  "Dán JSON, chọn ngôn ngữ, chỉnh namespace/tên class rồi Convert.");
tool(["JSON sắp xếp theo key", "sort key JSON"], json,
  "sắp xếp key theo bảng chữ cái, đệ quy cả object lồng nhau.",
  "Dán JSON rồi bấm Sort.");
for (let lang of ["DuckDB", "PostgreSQL", "C#", "JavaScript", "PowerShell",
  "Ubuntu", "macOS", "Git", "tự động hóa", "SCSS"]) {
  tool([`Code mẫu ${lang}`, `snippet ${lang}`], sample,
    `kho đoạn code ${lang} viết sẵn để dùng lại.`,
    "Mở tab lên, chọn mẫu cần dùng rồi copy.");
}
tool(["Độ tương đồng", "cosine similarity"], ai,
  "tính độ tương đồng cosine giữa 2 vector.",
  "Nhập 2 vector cùng số chiều, cách nhau dấu phẩy rồi bấm Calculate.");
tool(["Tạo Embedding giả", "vector mock generator"], ai,
  "sinh vector giả từ văn bản bằng N-Gram và SimHash.",
  "Chọn số chiều, N-Gram, nhập text, bấm Generate Vector rồi mang sang tool Độ tương đồng.");
tool(["Xem trước HTML", "HTML preview"], "Linh tinh",
  "dán HTML vào và xem kết quả ngay.",
  "Nhập HTML, bấm Xem trước, có cả chế độ toàn màn hình.");

// ─── Câu hỏi chung ────────────────────────────────────────────────────────────
add(["xin chào", "hello", "hi bạn", "chào buổi sáng", "alo có ai không"],
  "Chào bạn, em là Phô Mai Que, trợ lý làm việc của anh Tô Mạnh. Bạn cần hỏi tool nào?");
add(["bạn là ai", "em tên gì", "giới thiệu bản thân đi", "bạn là trợ lý của ai", "phô mai que là ai"],
  "Em là Phô Mai Que, trợ lý làm việc của anh Tô Mạnh, chuyên chỉ đường trong bộ tool này.");
add(["Tô Mạnh là ai", "ai làm ra trang này", "tác giả bộ tool là ai", "chủ của bạn là ai"],
  "Anh Tô Mạnh (GitHub tonguyenducmanh) là chủ của bộ tool này, và em là trợ lý làm việc của anh ấy.");
add(["bộ tool này có gì", "trang này làm được gì", "có những công cụ nào", "bạn giúp được gì"],
  "Có API testing/mocking, Automation, database, remote desktop, QR, Base64, Cimbar, xử lý văn bản, JSON, code mẫu, AI và OTP. Bạn cần món nào?");
add(["Agent là gì", "tải Agent ở đâu", "cài Agent thế nào", "vì sao phải chạy Agent", "daemon là gì"],
  "Agent là app chạy trên máy bạn làm backend cho API testing, mocking, automation, database, remote. Tải ở menu Trợ giúp trên header nha.");
add(["mã nguồn ở đâu", "repo github là gì", "có open source không", "xin link source code"],
  "Source ở GitHub tonguyenducmanh/devtools, trang web là tomanh.com.");
add(["dữ liệu có bị gửi đi đâu không", "chat này có an toàn không", "bạn có lưu câu hỏi không", "chatbot chạy ở đâu"],
  "Em chạy ngay trong trình duyệt, câu bạn gõ không gửi lên server và tải lại trang là em quên. Riêng từng tool có cách lưu riêng, ví dụ OTP lưu trong cache trình duyệt.");
add(["cảm ơn", "thank you", "giỏi quá", "tuyệt vời"],
  "Hihi em vui muốn chảy phô mai luôn á.");
add(["tạm biệt", "bye", "em đi ngủ đây", "hẹn gặp lại"],
  "Bái bai nha, cần gì cứ quay lại gọi Phô Mai Que.");
add(["mệt quá", "làm việc chán quá", "stress quá", "deadline dí quá"],
  "Thương ghê, nghỉ tay uống miếng nước đã nha. Rồi việc nào tool làm giúp được thì mình làm cho lẹ.");
add(["bạn ăn gì chưa", "bạn có ngon không", "cho ăn phô mai que không"],
  "Em là phô mai que số, chỉ kéo sợi được thôi, không ăn được đâu nè.");

// ─── Giọng cute và cách hỏi ───────────────────────────────────────────────────
const PREFIXES = ["", "bé ơi ", "cho hỏi ", "phô mai ơi ", "mình muốn biết ",
  "giúp mình với, ", "em ơi ", "hỏi xíu, ", "trợ lý ơi ", "cho tui hỏi "];
const SUFFIXES = ["", " vậy", " thế", " ạ", " nha", " nhỉ", " á", " dợ", " vậy bé", " đi"];
const OPENERS = ["Dạ ", "Hihi, ", "Nè nè, ", "Phô Mai Que nghe đây! ", "Ui, ",
  "Dạ có em! ", "Kéo sợi phô mai suy nghĩ xong rồi: ", "Ehe, ", "Oki nè, ", ""];
const CLOSERS = [" 🧀", " Iu bạn 🧀", " Cần gì cứ hỏi em tiếp nha~", " Nóng hổi vừa thổi vừa dùng nha!",
  " Chúc bạn làm việc mượt như phô mai tan~", " Hihi ✨", " Em hóng câu tiếp theo nè!",
  " Cố lên nha 💛", " Xong rồi đó ạ~", ""];

// Chia đều TOTAL câu hỏi không trùng nhau cho các chủ đề
let pools = topics.map(({ questions }) =>
  SUFFIXES.flatMap((suffix) =>
    PREFIXES.flatMap((prefix) =>
      questions.map((question) => prefix + question + suffix),
    ),
  ),
);
let data = [];
let seen = new Set();
for (let round = 0; data.length < TOTAL; round++) {
  if (pools.every((pool) => round >= pool.length)) {
    throw new Error(`Chỉ sinh được ${data.length} câu, cần ${TOTAL}`);
  }
  for (let t = 0; t < topics.length && data.length < TOTAL; t++) {
    // bước nhảy để mỗi chủ đề có đủ kiểu mở đầu, kết thúc
    let pool = pools[t];
    if (round >= pool.length) continue;
    let question = pool[(round * 37) % pool.length];
    if (pool.length % 37 === 0) question = pool[round];
    if (seen.has(question)) continue;
    seen.add(question);
    let n = data.length;
    let answer =
      OPENERS[n % OPENERS.length] +
      topics[t].answer +
      CLOSERS[(n + Math.floor(n / 10)) % CLOSERS.length];
    data.push([question, answer]);
  }
}

writeFileSync(
  OUTPUT,
  "[\n" + data.map((row) => JSON.stringify(row)).join(",\n") + "\n]\n",
);
console.log(`Đã sinh ${data.length} đoạn hội thoại, ${topics.length} chủ đề`);
