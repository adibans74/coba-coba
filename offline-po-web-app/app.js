// Konfigurasi sumber spreadsheet
const CONFIG = {
  spreadsheetId: "1U1WdeNNTd22IjTeJTkjWpKqNuh6zyzX1WaUn5Cwl0WA",
  // Kosongkan untuk membaca tab pertama. Isi nama tab jika ingin tab tertentu.
  sheetName: "",
  refreshMinutes: 5,
  cacheKey: "offline-po-sheet-cache-v1"
};

const $ = (id) => document.getElementById(id);
let allRows = [];
let headers = [];

function setMessage(text, error=false) {
  $("message").textContent = text;
  $("message").className = error ? "message error" : "message";
}
function updateNetwork() {
  const online = navigator.onLine;
  $("netDot").className = online ? "dot online" : "dot";
  $("netText").textContent = online ? "Online" : "Offline";
}
function cleanCell(cell) {
  if (!cell) return "";
  if (cell.f !== undefined && cell.f !== null) return String(cell.f);
  if (cell.v === null || cell.v === undefined) return "";
  return String(cell.v);
}
function loadCache() {
  try {
    const saved = JSON.parse(localStorage.getItem(CONFIG.cacheKey) || "null");
    if (saved && Array.isArray(saved.rows) && Array.isArray(saved.headers)) {
      headers = saved.headers;
      allRows = saved.rows;
      render();
      $("lastSync").textContent = "Sinkronisasi terakhir: " + new Date(saved.savedAt).toLocaleString("id-ID");
      setMessage("Menampilkan data tersimpan. " + (navigator.onLine ? "Memperbarui dari Google Sheets..." : "Anda sedang offline."));
      return true;
    }
  } catch (e) { console.warn("Cache tidak dapat dibaca", e); }
  return false;
}
function fetchSheet() {
  return new Promise((resolve, reject) => {
    if (!navigator.onLine) return reject(new Error("Tidak ada koneksi internet."));
    const callback = "__poSheetCallback";
    const old = document.getElementById("sheetJsonp");
    if (old) old.remove();
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Waktu koneksi habis. Pastikan spreadsheet dapat dilihat oleh siapa saja yang memiliki link."));
    }, 20000);
    function cleanup() {
      clearTimeout(timer);
      delete window[callback];
      const script = document.getElementById("sheetJsonp");
      if (script) script.remove();
    }
    window[callback] = (response) => {
      cleanup();
      if (!response || response.status !== "ok") {
        const reason = response?.errors?.[0]?.detailed_message || response?.errors?.[0]?.message || "Google Sheets tidak mengembalikan data.";
        return reject(new Error(reason));
      }
      const table = response.table;
      const cols = table.cols || [];
      const rows = table.rows || [];
      const names = cols.map((c, i) => c.label || c.id || `Kolom ${i+1}`);
      const values = rows.map(row => (row.c || []).map(cleanCell));
      resolve({headers:names, rows:values});
    };
    let url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(CONFIG.spreadsheetId)}/gviz/tq?tqx=${encodeURIComponent("out:json;responseHandler:"+callback)}`;
    if (CONFIG.sheetName) url += "&sheet=" + encodeURIComponent(CONFIG.sheetName);
    const script = document.createElement("script");
    script.id = "sheetJsonp";
    script.src = url;
    script.onerror = () => { cleanup(); reject(new Error("Gagal mengambil spreadsheet. Periksa izin akses dan nama tab.")); };
    document.head.appendChild(script);
  });
}
async function syncData() {
  $("syncBtn").disabled = true;
  $("syncBtn").textContent = "Memuat...";
  try {
    const data = await fetchSheet();
    headers = data.headers;
    allRows = data.rows;
    const savedAt = new Date().toISOString();
    localStorage.setItem(CONFIG.cacheKey, JSON.stringify({...data, savedAt}));
    $("lastSync").textContent = "Sinkronisasi terakhir: " + new Date(savedAt).toLocaleString("id-ID");
    setMessage("Data berhasil diperbarui dari Google Sheets.");
    render();
  } catch (err) {
    setMessage(allRows.length ? "Tidak dapat memperbarui. Menampilkan data sinkronisasi terakhir. " + err.message : "Gagal memuat data: " + err.message, true);
  } finally {
    $("syncBtn").disabled = false;
    $("syncBtn").textContent = "↻ Sinkronkan";
  }
}
function render() {
  const query = $("search").value.trim().toLowerCase();
  const filtered = allRows.filter(row => row.some(cell => String(cell).toLowerCase().includes(query)));
  $("totalRows").textContent = allRows.length.toLocaleString("id-ID");
  $("totalCols").textContent = headers.length.toLocaleString("id-ID");
  $("rowInfo").textContent = `${filtered.length.toLocaleString("id-ID")} dari ${allRows.length.toLocaleString("id-ID")} baris`;
  const thead = $("dataTable").querySelector("thead");
  const tbody = $("dataTable").querySelector("tbody");
  thead.innerHTML = "";
  tbody.innerHTML = "";
  if (!headers.length) {
    tbody.innerHTML = '<tr><td class="empty">Belum ada data. Klik Sinkronkan saat online.</td></tr>';
    return;
  }
  const trh = document.createElement("tr");
  headers.forEach(h => { const th=document.createElement("th"); th.textContent=h; trh.appendChild(th); });
  thead.appendChild(trh);
  if (!filtered.length) {
    const tr=document.createElement("tr"), td=document.createElement("td");
    td.colSpan=headers.length; td.className="empty"; td.textContent="Data tidak ditemukan.";
    tr.appendChild(td); tbody.appendChild(tr); return;
  }
  const fragment=document.createDocumentFragment();
  filtered.forEach(row => {
    const tr=document.createElement("tr");
    headers.forEach((_,i) => { const td=document.createElement("td"); td.textContent=row[i] ?? ""; tr.appendChild(td); });
    fragment.appendChild(tr);
  });
  tbody.appendChild(fragment);
}
$("search").addEventListener("input", render);
$("clearBtn").addEventListener("click", () => { $("search").value=""; render(); });
$("syncBtn").addEventListener("click", syncData);
window.addEventListener("online", () => { updateNetwork(); syncData(); });
window.addEventListener("offline", updateNetwork);
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(console.warn));
updateNetwork();
loadCache();
if (navigator.onLine) syncData();
setInterval(() => { if (navigator.onLine) syncData(); }, CONFIG.refreshMinutes * 60 * 1000);