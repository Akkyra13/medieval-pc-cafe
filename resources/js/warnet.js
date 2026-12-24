const warnetStore = {
  zoneFilter: "ALL",
  onlyAvailable: false,
  selectedZoneId: 1,
  selectedPackageId: 2,
  billingMode: "paket",
  selectedEceranZoneId: 1,
  eceranHours: 1,
  customHours: 3,
  useCustomHours: false,
  quantity: 1,
  zones: [
    { id: 1, name: "Commoner", ratePerHour: 7000, cpu: "Core i5-12400F", gpu: "RTX 3060", ram: "16GB DDR4", monitor: "144Hz FHD" },
    { id: 2, name: "Noble", ratePerHour: 12000, cpu: "Core i7-13700F", gpu: "RTX 4070", ram: "32GB DDR5", monitor: "240Hz FHD" },
    { id: 3, name: "Royalty", ratePerHour: 25000, cpu: "Core i9-14900K", gpu: "RTX 4080 Super", ram: "64GB DDR5", monitor: "240Hz QHD" }
  ],
  packages: [
    { id: 1, zoneId: 1, name: "Paket Santai", hours: 2, price: 14000, active: true },
    { id: 2, zoneId: 1, name: "Paket Mabar", hours: 5, price: 30000, active: true },
    { id: 3, zoneId: 2, name: "Noble Pass", hours: 3, price: 34000, active: true },
    { id: 4, zoneId: 3, name: "Royalty Session", hours: 2, price: 48000, active: true }
  ],
  pcs: [
    { id: "PC-01", zoneId: 1, ipAddress: "192.168.1.101", status: "Tersedia", user: null },
    { id: "PC-02", zoneId: 1, ipAddress: "192.168.1.102", status: "Digunakan", user: null },
    { id: "PC-03", zoneId: 1, ipAddress: "192.168.1.103", status: "Tersedia", user: null },
    { id: "PC-04", zoneId: 2, ipAddress: "192.168.1.201", status: "Digunakan", user: null },
    { id: "PC-05", zoneId: 2, ipAddress: "192.168.1.202", status: "Tersedia", user: null },
    { id: "PC-06", zoneId: 3, ipAddress: "192.168.1.301", status: "Maintenance", user: null }
  ],
  accounts: [],
  transactions: []
};
const EMPTY_DATA_TEXT = "data tidak ditemukan";
const EMPTY_PROFILE_BILLING_TEXT = "-";
const DEFAULT_DELETE_CONFIRM_MSG = "Yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.";
function isEmptyPlaceholder(val) {
  if (val === null || val === undefined) return true;
  const cleaned = String(val).trim().toLowerCase();
  return (
    cleaned === "" ||
    cleaned === "-" ||
    cleaned === "tidak ada data" ||
    cleaned === EMPTY_DATA_TEXT.toLowerCase()
  );
}
function getDeleteConfirmMessage(el) {
  if (!el) return DEFAULT_DELETE_CONFIRM_MSG;
  const direct = el.getAttribute("data-confirm") || el.getAttribute("confirm");
  if (direct && String(direct).trim() !== "") return String(direct).trim();
  const parentForm = el.closest ? el.closest("form") : null;
  if (parentForm) {
    const formMsg = parentForm.getAttribute("data-confirm") || parentForm.getAttribute("confirm");
    if (formMsg && String(formMsg).trim() !== "") return String(formMsg).trim();
  }
  return DEFAULT_DELETE_CONFIRM_MSG;
}
function hasDeleteConfirmAttr(el) {
  if (!el) return false;
  return el.hasAttribute("data-confirm") || el.hasAttribute("confirm");
}
function isTableDeleteElement(el) {
  if (!el || !el.closest || !el.closest("table")) return false;
  const label = (el.textContent || "").trim().toLowerCase();
  return (
    hasDeleteConfirmAttr(el) ||
    label === "hapus" ||
    label === "delete" ||
    el.classList.contains("btn-danger") ||
    el.dataset.action === "delete"
  );
}
function showFlashMessage(message, type = "success") {
  if (!message) return;
  let container = document.getElementById("warnet-flash-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "warnet-flash-container";
    container.style.position = "fixed";
    container.style.top = "16px";
    container.style.right = "16px";
    container.style.zIndex = "9999";
    container.style.display = "flex";
    container.style.flexDirection = "column";
    container.style.gap = "8px";
    container.style.maxWidth = "380px";
    document.body.appendChild(container);
  }
  const alertEl = document.createElement("div");
  alertEl.className = `alert alert-${type}`;
  alertEl.setAttribute("role", "alert");
  alertEl.style.padding = "12px 16px";
  alertEl.style.borderRadius = "8px";
  alertEl.style.fontWeight = "500";
  alertEl.style.boxShadow = "0 8px 20px rgba(0,0,0,0.25)";
  alertEl.style.backgroundColor = type === "error" || type === "danger" ? "#dc2626" : "#059669";
  alertEl.style.color = "#ffffff";
  alertEl.textContent = message;
  container.appendChild(alertEl);
  setTimeout(() => {
    alertEl.style.opacity = "0";
    alertEl.style.transition = "opacity 0.25s ease";
    setTimeout(() => alertEl.remove(), 260);
  }, 3500);
}
function formatRupiah(num) {
  if (num === null || num === undefined || num === "" || Number.isNaN(Number(num))) {
    return EMPTY_DATA_TEXT;
  }
  return "Rp " + Number(num).toLocaleString("id-ID");
}
function formatMinutes(mins) {
  const safe = Number(mins);
  if (mins === null || mins === undefined || mins === "" || Number.isNaN(safe) || safe <= 0) {
    return EMPTY_DATA_TEXT;
  }
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${h}j ${String(m).padStart(2, "0")}m`;
}
function formatProfileQuotaMinutes(mins) {
  const safe = Number(mins);
  if (mins === null || mins === undefined || mins === "" || Number.isNaN(safe) || safe <= 0) {
    return EMPTY_PROFILE_BILLING_TEXT;
  }
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${h}j ${String(m).padStart(2, "0")}m`;
}
function parseNumberSafe(val, fallback = 0) {
  if (typeof val === "number") return Number.isFinite(val) ? val : fallback;
  if (typeof val === "string") {
    const cleaned = val.replace(/[^\d.-]/g, "");
    if (!cleaned) return fallback;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}
function pickFirstValue(obj, paths, fallback = undefined) {
  if (!obj || typeof obj !== "object") return fallback;
  for (const path of paths) {
    const parts = path.split(".");
    let cur = obj;
    let found = true;
    for (const part of parts) {
      if (cur === null || cur === undefined || typeof cur !== "object" || !(part in cur)) {
        found = false;
        break;
      }
      cur = cur[part];
    }
    if (found && cur !== null && cur !== undefined && String(cur).trim() !== "") {
      return cur;
    }
  }
  return fallback;
}
function parseJsonAttr(el, attrName, fallback = null) {
  if (!el || !el.dataset || !el.dataset[attrName]) return fallback;
  try {
    const parsed = JSON.parse(el.dataset[attrName]);
    return parsed ?? fallback;
  } catch (_) {
    return fallback;
  }
}
function extractTextFromCandidate(val) {
  if (val === null || val === undefined) return "";
  if (typeof val === "object") {
    return String(
      val.username ??
      val.nama_akun ??
      val.nama_member ??
      val.nama_user ??
      val.nama_pelanggan ??
      val.nama_paket ??
      val.nama_bill ??
      val.nama_zona ??
      val.nama ??
      val.name ??
      val.label ??
      ""
    ).trim();
  }
  return String(val).trim();
}
function normalizeZones(rawZones, allowFallback = true) {
  if (!Array.isArray(rawZones) || rawZones.length === 0) {
    return allowFallback ? warnetStore.zones : [];
  }
  const rootEl =
    document.getElementById("admin-billing-root") ||
    document.getElementById("billing-page-root") ||
    document.getElementById("denah-page-root") ||
    document.getElementById("admin-pc-root") ||
    document.getElementById("admin-account-root");
  const rawBills =
    parseJsonAttr(rootEl, "bills", null) ??
    parseJsonAttr(rootEl, "packages", null);
  const normalizedBills = Array.isArray(rawBills) && rawBills.length > 0
    ? normalizeBills(rawBills, false)
    : [];
  return rawZones.map((z, idx) => {
    const zoneIdRaw = pickFirstValue(z, ["id", "id_zona", "zona_id", "zone_id"], null);
    const zoneId = zoneIdRaw !== null ? parseNumberSafe(zoneIdRaw, idx + 1) : idx + 1;
    const rawRate = pickFirstValue(z, [
      "ratePerHour",
      "rate_per_hour",
      "tarif_per_jam",
      "tarifPerJam",
      "tarif_jam",
      "harga_per_jam",
      "hargaPerJam",
      "harga_jam",
      "tarif",
      "harga",
      "rate",
      "price",
      "biaya_per_jam",
      "biaya",
      "zona.tarif_per_jam",
      "zona.harga_per_jam",
      "zona.tarif",
      "zona.harga"
    ], null);
    let parsedRate = rawRate !== null && String(rawRate).trim() !== ""
      ? parseNumberSafe(rawRate, null)
      : null;
    if ((parsedRate === null || !Number.isFinite(parsedRate)) && normalizedBills.length > 0) {
      const zoneBills = normalizedBills.filter(
        b => b.zoneId !== null && Number(b.zoneId) === Number(zoneId) &&
             b.price !== null && Number.isFinite(Number(b.price)) && Number(b.price) > 0
      );
      if (zoneBills.length > 0) {
        const regulerBill = zoneBills.find(b => String(b.name).toLowerCase().includes("reguler"));
        const targetBill = regulerBill || zoneBills[0];
        const hrs = targetBill.hours !== null && Number.isFinite(Number(targetBill.hours)) && Number(targetBill.hours) > 0
          ? Number(targetBill.hours)
          : 1;
        parsedRate = Math.round(Number(targetBill.price) / hrs);
      }
    }
    const rawName = pickFirstValue(
      z,
      ["name", "nama_zona", "nama", "zone_name", "zona.nama_zona", "zona.name"],
      null
    );
    const cpuVal = pickFirstValue(z, ["spek_cpu", "cpu", "spesifikasi_cpu", "spec_cpu", "deskripsi", "keterangan"], null);
    const gpuVal = pickFirstValue(z, ["spek_gpu", "gpu", "spesifikasi_gpu", "spec_gpu"], null);
    const ramVal = pickFirstValue(z, ["spek_ram", "ram", "spesifikasi_ram", "spec_ram"], null);
    const monitorVal = pickFirstValue(z, ["spek_monitor", "monitor", "spesifikasi_monitor", "spec_monitor"], null);
    return {
      id: zoneId,
      name: rawName && String(rawName).trim() !== "" ? String(rawName).trim() : EMPTY_DATA_TEXT,
      ratePerHour: parsedRate !== null && Number.isFinite(parsedRate) ? parsedRate : null,
      cpu: cpuVal && String(cpuVal).trim() !== "" ? String(cpuVal).trim() : EMPTY_DATA_TEXT,
      gpu: gpuVal && String(gpuVal).trim() !== "" ? String(gpuVal).trim() : EMPTY_DATA_TEXT,
      ram: ramVal && String(ramVal).trim() !== "" ? String(ramVal).trim() : EMPTY_DATA_TEXT,
      monitor: monitorVal && String(monitorVal).trim() !== "" ? String(monitorVal).trim() : EMPTY_DATA_TEXT
    };
  });
}
function normalizePcs(rawPcs) {
  if (!Array.isArray(rawPcs) || rawPcs.length === 0) return warnetStore.pcs;
  const rootEl =
    document.getElementById("denah-page-root") ||
    document.getElementById("admin-pc-root");
  const statusMapRaw = parseJsonAttr(rootEl, "status", null);
  const defaultStatusMap = {
    O: "Digunakan",
    A: "Tersedia",
    M: "Maintenance"
  };
  const statusLookup = {};
  Object.entries(defaultStatusMap).forEach(([k, v]) => {
    statusLookup[String(k).trim().toLowerCase()] = v;
  });
  if (statusMapRaw && typeof statusMapRaw === "object" && !Array.isArray(statusMapRaw)) {
    Object.entries(statusMapRaw).forEach(([k, v]) => {
      if (v !== null && v !== undefined && String(v).trim() !== "") {
        statusLookup[String(k).trim().toLowerCase()] = String(v).trim();
      }
    });
  }
  return rawPcs.map(pc => {
    const rawUser = pickFirstValue(pc, [
      "user_aktif",
      "active_user",
      "activeUser",
      "user",
      "username",
      "pelanggan.username",
      "akun.username",
      "akun.nama",
      "akun.name",
      "member.username",
      "sesiBermain.akun.username",
      "sesiBermain.akun.nama",
      "sesiBermain.username",
      "sesi_aktif.akun.username",
      "sesi_aktif.username",
      "sesi.akun.username",
      "sesi.username"
    ], null);
    const resolvedUser = (typeof rawUser === "object" && rawUser !== null)
      ? (rawUser.username ?? rawUser.nama ?? rawUser.name ?? null)
      : rawUser;
    const rawStatusText = extractTextFromCandidate(
      pickFirstValue(pc, ["status", "status_pc", "status_unit", "kondisi", "nama_status"], EMPTY_DATA_TEXT)
    ) || EMPTY_DATA_TEXT;
    const mappedStatus = statusLookup[rawStatusText.toLowerCase()];
    const statusText = mappedStatus || rawStatusText;
    const rawId = String(pickFirstValue(pc, ["id", "id_pc", "kode_pc", "kode_unit", "nomor_pc", "no_pc", "nama_pc", "pc.kode_pc", "pc.nama_pc"], EMPTY_DATA_TEXT)).trim();
    const rawIp = String(pickFirstValue(pc, ["ipAddress", "ip_address", "ip"], "")).trim();
    return {
      id: rawId || EMPTY_DATA_TEXT,
      zoneId: parseNumberSafe(pickFirstValue(pc, ["zoneId", "id_zona", "zona_id", "zone_id", "zona.id_zona", "zona.id", "pc.id_zona"], 1), 1),
      ipAddress: rawIp || null,
      status: statusText,
      user: resolvedUser && !isEmptyPlaceholder(resolvedUser) ? String(resolvedUser) : null
    };
  });
}
function normalizeAccounts(rawUsers) {
  if (!Array.isArray(rawUsers) || rawUsers.length === 0) return [];
  return rawUsers.map(u => {
    const idAkun = pickFirstValue(u, ["id_akun"], null);
    const idUtama = pickFirstValue(u, ["id", "user_id"], null);
    return {
      id: idAkun ?? idUtama ?? EMPTY_DATA_TEXT,
      idAkun,
      userId: idUtama,
      username: String(pickFirstValue(u, ["username", "user_name"], EMPTY_DATA_TEXT)),
      name: String(pickFirstValue(u, ["name", "nama", "nama_lengkap"], EMPTY_DATA_TEXT)),
      phone: String(pickFirstValue(u, ["phone", "no_hp", "telepon", "no_telepon"], EMPTY_DATA_TEXT)),
      status: String(pickFirstValue(u, ["status"], EMPTY_DATA_TEXT)),
      quota: {
        1: parseNumberSafe(pickFirstValue(u, ["quota.1", "commoner", "sisa_commoner", "quota_commoner", "saldo_commoner"], 0), 0),
        2: parseNumberSafe(pickFirstValue(u, ["quota.2", "noble", "sisa_noble", "quota_noble", "saldo_noble"], 0), 0),
        3: parseNumberSafe(pickFirstValue(u, ["quota.3", "royalty", "sisa_royalty", "quota_royalty", "saldo_royalty"], 0), 0)
      },
      activePc: pickFirstValue(u, ["activePc", "active_pc", "id_pc"], null)
    };
  });
}
function extractPriceFromBill(rawBill, fallbackPrice = null) {
  const candidate = pickFirstValue(rawBill, [
    "price",
    "harga",
    "harga_paket",
    "harga_jual",
    "harga_satuan",
    "harga_per_jam",
    "tarif_per_jam",
    "tarif_paket",
    "tarif",
    "nominal_harga",
    "nominal_paket",
    "nominal",
    "total_harga",
    "total_biaya",
    "jumlah_bayar",
    "total",
    "biaya",
    "paket.harga",
    "paket.price",
    "paket.tarif",
    "paket.nominal",
    "bill.harga",
    "bill.price",
    "billing.harga",
    "billing.price",
    "pivot.harga",
    "pivot.price"
  ], null);
  if (candidate !== null && candidate !== undefined && String(candidate).trim() !== "") {
    const num = parseNumberSafe(candidate, NaN);
    if (Number.isFinite(num) && num >= 0) {
      return num;
    }
  }
  return fallbackPrice;
}
function parseActiveFlag(activeRaw) {
  if (activeRaw === null || activeRaw === undefined) return true;
  if (typeof activeRaw === "string") {
    const normalized = activeRaw.trim().toLowerCase();
    return !["0", "false", "f", "nonaktif", "inactive", "tidak aktif"].includes(normalized);
  }
  return Boolean(activeRaw);
}
function normalizeBills(rawBills, allowFallback = true) {
  if (!Array.isArray(rawBills) || rawBills.length === 0) {
    return allowFallback ? warnetStore.packages : [];
  }
  return rawBills.map((p, idx) => {
    const pkgNameRaw = pickFirstValue(p, [
      "name",
      "nama_paket",
      "nama_bill",
      "nama",
      "judul",
      "paket.nama_paket",
      "paket.name",
      "paket.nama",
      "bill.nama_paket",
      "bill.name"
    ], null);
    const pkgName = typeof pkgNameRaw === "object" && pkgNameRaw !== null
      ? (pkgNameRaw.nama_paket ?? pkgNameRaw.name ?? pkgNameRaw.nama ?? EMPTY_DATA_TEXT)
      : (pkgNameRaw && String(pkgNameRaw).trim() !== "" ? String(pkgNameRaw).trim() : EMPTY_DATA_TEXT);
    const rawHours = pickFirstValue(p, [
      "hours",
      "durasi_jam",
      "durasi",
      "jam",
      "jumlah_jam",
      "paket.durasi_jam",
      "paket.hours",
      "paket.durasi"
    ], null);
    const parsedHours = rawHours !== null && String(rawHours).trim() !== ""
      ? parseNumberSafe(rawHours, null)
      : null;
    const parsedPrice = extractPriceFromBill(p, null);
    const activeRaw = pickFirstValue(p, ["active", "is_active", "aktif", "status_aktif", "status"], null);
    const isActive = parseActiveFlag(activeRaw);
    const zoneIdRaw = pickFirstValue(
      p,
      ["zoneId", "id_zona", "zona_id", "zone_id", "zona.id_zona", "zona.id", "paket.id_zona"],
      null
    );
    const zoneNameRaw = extractTextFromCandidate(
      pickFirstValue(
        p,
        ["nama_zona", "zona", "zone", "zona.nama_zona", "zona.name", "paket.zona"],
        ""
      )
    );
    return {
      id: parseNumberSafe(pickFirstValue(p, ["id", "id_paket", "id_bill", "paket_id", "bill_id"], idx + 1), idx + 1),
      id_paket: parseNumberSafe(pickFirstValue(p, ["id_paket", "id", "id_bill", "paket_id", "bill_id"], idx + 1), idx + 1),
      zoneId: zoneIdRaw !== null ? parseNumberSafe(zoneIdRaw, null) : null,
      id_zona: zoneIdRaw !== null ? parseNumberSafe(zoneIdRaw, null) : null,
      zoneName: zoneNameRaw || EMPTY_DATA_TEXT,
      name: pkgName,
      nama_paket: pkgName,
      hours: parsedHours !== null && Number.isFinite(parsedHours) ? parsedHours : null,
      durasi_jam: parsedHours !== null && Number.isFinite(parsedHours) ? parsedHours : null,
      price: parsedPrice !== null && Number.isFinite(parsedPrice) ? parsedPrice : null,
      harga_paket: parsedPrice !== null && Number.isFinite(parsedPrice) ? parsedPrice : null,
      active: isActive,
      status_aktif: isActive
    };
  });
}
function normalizeEceran(rawEceran) {
  const rootEl =
    document.getElementById("admin-billing-root") ||
    document.getElementById("billing-page-root");
  const rawBills =
    parseJsonAttr(rootEl, "bills", null) ??
    parseJsonAttr(rootEl, "packages", null);
  const zones = normalizeZones(parseJsonAttr(rootEl, "zones", null), true);
  const sourceList =
    Array.isArray(rawEceran) && rawEceran.length > 0
      ? rawEceran
      : (Array.isArray(rawBills) ? rawBills : []);
  if (sourceList.length === 0) return [];
  return normalizeBills(sourceList, false).map(item => {
    const matchedZone = item.zoneId !== null
      ? zones.find(z => Number(z.id) === Number(item.zoneId))
      : null;
    const zoneName = !isEmptyPlaceholder(matchedZone?.name)
      ? matchedZone.name
      : (!isEmptyPlaceholder(item.zoneName) ? item.zoneName : EMPTY_DATA_TEXT);
    const hoursText = item.hours !== null && item.hours !== undefined ? `${item.hours} Jam` : EMPTY_DATA_TEXT;
    return {
      ...item,
      zoneName,
      unit: hoursText
    };
  });
}
function normalizeTransactions(rawTx, allowFallback = false) {
  if (!Array.isArray(rawTx) || rawTx.length === 0) {
    return allowFallback ? warnetStore.transactions : [];
  }
  const rootEl =
    document.getElementById("billing-page-root") ||
    document.getElementById("admin-billing-root") ||
    document.getElementById("profile-page-root");
  const isAdminBilling = Boolean(document.getElementById("admin-billing-root"));
  const zones = normalizeZones(parseJsonAttr(rootEl, "zones", null), !isAdminBilling);
  const packages = normalizeBills(
    parseJsonAttr(rootEl, "bills", null) ?? parseJsonAttr(rootEl, "packages", null),
    !isAdminBilling
  );
  const rawAccounts = parseJsonAttr(rootEl, "accounts", null) ?? parseJsonAttr(rootEl, "users", null);
  const accounts = Array.isArray(rawAccounts) && rawAccounts.length > 0
    ? normalizeAccounts(rawAccounts)
    : [];
  return rawTx.map(t => {
    const rawAccountId = pickFirstValue(
      t,
      [
        "id_akun_pelanggan",
        "id_akun",
        "akun_id",
        "pelanggan_id",
        "user_id",
        "id_user",
        "member_id",
        "pelanggan.id_akun",
        "pelanggan.id",
        "akun_pelanggan.id_akun",
        "akun_pelanggan.id",
        "akunPelanggan.id_akun",
        "akunPelanggan.id",
        "akun.id_akun",
        "akun.id",
        "user.id"
      ],
      null
    );
    const matchedAccount = rawAccountId !== null && String(rawAccountId).trim() !== ""
      ? accounts.find(acc => {
          const keys = [acc.id, acc.idAkun, acc.userId]
            .filter(v => v !== null && v !== undefined && !isEmptyPlaceholder(v))
            .map(v => String(v).trim().toLowerCase());
          return keys.includes(String(rawAccountId).trim().toLowerCase());
        })
      : null;
    let memberVal = EMPTY_DATA_TEXT;
    const usernameCandidates = [
      t.username,
      t.member_username,
      t.akun_username,
      t.pelanggan_username,
      t.user_username,
      t.pelanggan?.username,
      t.akun?.username,
      t.akun_pelanggan?.username,
      t.akunPelanggan?.username,
      t.user?.username,
      matchedAccount?.username,
      t.member
    ];
    for (const cand of usernameCandidates) {
      if (cand !== null && cand !== undefined && typeof cand !== "object") {
        const text = String(cand).trim();
        if (!isEmptyPlaceholder(text) && !/^member\s*#\d+$/i.test(text) && !/^\d+$/.test(text)) {
          memberVal = text;
          break;
        }
      } else if (typeof cand === "object" && cand !== null && cand.username) {
        const text = String(cand.username).trim();
        if (!isEmptyPlaceholder(text)) {
          memberVal = text;
          break;
        }
      }
    }
    const timeVal = extractTextFromCandidate(
      pickFirstValue(t, [
        "time",
        "waktu",
        "waktu_transaksi",
        "tgl_transaksi",
        "tanggal_transaksi",
        "tanggal",
        "created_at",
        "updated_at"
      ], EMPTY_DATA_TEXT)
    ) || EMPTY_DATA_TEXT;
    const directLabel = extractTextFromCandidate(
      pickFirstValue(t, [
        "label",
        "zona_durasi",
        "zona_dan_durasi",
        "paket_durasi",
        "paket_dan_durasi",
        "nama_paket",
        "keterangan",
        "deskripsi",
        "catatan",
        "jenis_transaksi",
        "tipe_transaksi",
        "item"
      ], "")
    );
    const amountVal = pickFirstValue(t, [
      "amount",
      "saldo",
      "total_bayar",
      "nominal",
      "total",
      "total_harga",
      "harga",
      "biaya"
    ], null);
    const parsedAmount = amountVal !== null && String(amountVal).trim() !== ""
      ? parseNumberSafe(amountVal, null)
      : null;
    const qtyTx = parseNumberSafe(pickFirstValue(t, ["qty", "quantity", "jumlah", "kuantitas"], 1), 1);
    const modeTx = String(pickFirstValue(t, ["mode", "tipe_pembelian", "jenis_pembelian"], "")).toLowerCase();
    let builtLabel = directLabel;
    if (!builtLabel || isEmptyPlaceholder(builtLabel)) {
      const matchedPkgId = parseNumberSafe(
        pickFirstValue(t, ["id_paket", "paket_id", "id_bill", "bill_id"], NaN),
        NaN
      );
      let matchedPkg = Number.isFinite(matchedPkgId)
        ? packages.find(p => Number(p.id) === Number(matchedPkgId))
        : null;
      if (!matchedPkg && parsedAmount !== null && parsedAmount > 0 && modeTx !== "eceran") {
        matchedPkg = packages.find(p => p.price !== null && Number(p.price) === Number(parsedAmount)) || null;
      }
      const matchedZoneId = parseNumberSafe(
        pickFirstValue(
          t,
          ["id_zona", "zona_id", "zone_id", "paket.id_zona", "paket_billing.id_zona"],
          matchedPkg?.zoneId ?? NaN
        ),
        NaN
      );
      const matchedZone = Number.isFinite(matchedZoneId)
        ? zones.find(z => Number(z.id) === Number(matchedZoneId))
        : null;
      const zoneName = extractTextFromCandidate(
        pickFirstValue(t, [
          "nama_zona",
          "zona",
          "zone",
          "paket.zona",
          "paket_billing.zona",
          "paketBilling.zona",
          "bill.zona"
        ], !isEmptyPlaceholder(matchedZone?.name) ? (matchedZone?.name || "") : "")
      );
      const pkgName = modeTx === "eceran"
        ? "Eceran"
        : extractTextFromCandidate(
            pickFirstValue(t, [
              "nama_paket",
              "nama_bill",
              "paket",
              "paket_billing",
              "paketBilling",
              "bill",
              "billing"
            ], !isEmptyPlaceholder(matchedPkg?.name) ? (matchedPkg?.name || "") : "")
          );
      const durasiJam = extractTextFromCandidate(
        pickFirstValue(t, [
          "durasi_jam",
          "durasi",
          "hours",
          "jam",
          "jumlah_jam",
          "paket.durasi_jam",
          "paket.hours",
          "paket_billing.durasi_jam",
          "paketBilling.durasi_jam",
          "bill.durasi_jam"
        ], matchedPkg?.hours ?? "")
      );
      const durasiMenit = extractTextFromCandidate(
        pickFirstValue(t, [
          "durasi_menit",
          "menit",
          "minutes",
          "paket.durasi_menit",
          "paket_billing.durasi_menit"
        ], "")
      );
      let durText = "";
      if (durasiJam !== "") {
        durText = durasiJam.toLowerCase().includes("jam") ? ` (${durasiJam})` : ` (${durasiJam} Jam)`;
      } else if (durasiMenit !== "") {
        durText = durasiMenit.toLowerCase().includes("menit") ? ` (${durasiMenit})` : ` (${durasiMenit} Menit)`;
      }
      const qtySuffix = qtyTx > 1 ? ` x${qtyTx}` : "";
      if (zoneName && pkgName) {
        builtLabel = `${zoneName} - ${pkgName}${durText}${qtySuffix}`;
      } else if (pkgName) {
        builtLabel = `${pkgName}${durText}${qtySuffix}`;
      } else if (zoneName) {
        builtLabel = `${zoneName}${durText}${qtySuffix}`;
      } else if (durText) {
        builtLabel = `${durText.replace(/^\s*\(|\)\s*$/g, "")}${qtySuffix}`;
      } else {
        builtLabel = EMPTY_DATA_TEXT;
      }
    }
    const methodVal = extractTextFromCandidate(
      pickFirstValue(t, [
        "method",
        "metode_pembayaran",
        "metode",
        "payment_method",
        "channel_pembayaran"
      ], EMPTY_DATA_TEXT)
    ) || EMPTY_DATA_TEXT;
    const rawTxId = String(pickFirstValue(t, ["id", "id_transaksi", "kode_transaksi", "no_transaksi", "transaction_id"], EMPTY_DATA_TEXT)).trim();
    return {
      id: isEmptyPlaceholder(rawTxId) ? EMPTY_DATA_TEXT : rawTxId,
      member: isEmptyPlaceholder(memberVal) ? EMPTY_DATA_TEXT : String(memberVal),
      ownerId: rawAccountId,
      ownerUsername: !isEmptyPlaceholder(memberVal) ? memberVal : null,
      time: isEmptyPlaceholder(timeVal) ? EMPTY_DATA_TEXT : String(timeVal),
      label: isEmptyPlaceholder(builtLabel) ? EMPTY_DATA_TEXT : String(builtLabel),
      method: isEmptyPlaceholder(methodVal) ? EMPTY_DATA_TEXT : String(methodVal),
      amount: parsedAmount
    };
  });
}
function getResolvedDenahData() {
  const rootEl = document.getElementById("denah-page-root");
  const pcs = normalizePcs(parseJsonAttr(rootEl, "pcs", null));
  const zones = normalizeZones(parseJsonAttr(rootEl, "zones", null));
  return { pcs, zones };
}
function getResolvedAdminPcData() {
  const rootEl = document.getElementById("admin-pc-root");
  const pcs = normalizePcs(parseJsonAttr(rootEl, "pcs", null));
  const zones = normalizeZones(parseJsonAttr(rootEl, "zones", null));
  return { pcs, zones };
}
function getResolvedAdminAccountData() {
  const rootEl = document.getElementById("admin-account-root");
  const accounts = normalizeAccounts(
    parseJsonAttr(rootEl, "users", null) ?? parseJsonAttr(rootEl, "accounts", null)
  );
  const zones = normalizeZones(parseJsonAttr(rootEl, "zones", null));
  return { accounts, zones };
}
function getResolvedBillingData() {
  const adminRoot = document.getElementById("admin-billing-root");
  const billingRoot = document.getElementById("billing-page-root");
  const rootEl = adminRoot || billingRoot;
  const isAdmin = Boolean(adminRoot);
  const zones = normalizeZones(parseJsonAttr(rootEl, "zones", null), !isAdmin);
  const packages = normalizeBills(
    parseJsonAttr(rootEl, "bills", null) ?? parseJsonAttr(rootEl, "packages", null),
    !isAdmin
  );
  const eceran = normalizeEceran(parseJsonAttr(rootEl, "eceran", null));
  const transactions = normalizeTransactions(parseJsonAttr(rootEl, "transactions", null), false);
  return { zones, packages, eceran, transactions };
}
function getResolvedProfileTransactions() {
  const rootEl = document.getElementById("profile-page-root");
  const rawTx = parseJsonAttr(rootEl, "transactions", null);
  if (Array.isArray(rawTx)) {
    if (rawTx.length === 0) return [];
    return normalizeTransactions(rawTx, false).map((item, idx) => ({
      ...item,
      _fromProfileBackend: true,
      _raw: rawTx[idx] || {}
    }));
  }
  return [];
}
function getZoneById(id) {
  const activeRoots = [
    document.getElementById("denah-page-root"),
    document.getElementById("admin-billing-root"),
    document.getElementById("billing-page-root"),
    document.getElementById("admin-pc-root"),
    document.getElementById("admin-account-root")
  ].filter(Boolean);
  for (const rootEl of activeRoots) {
    const rawZones = parseJsonAttr(rootEl, "zones", null);
    if (Array.isArray(rawZones) && rawZones.length > 0) {
      const normalized = normalizeZones(rawZones, false);
      const found = normalized.find(z => Number(z.id) === Number(id));
      if (found) return found;
      return {
        id,
        name: EMPTY_DATA_TEXT,
        ratePerHour: null,
        cpu: EMPTY_DATA_TEXT,
        gpu: EMPTY_DATA_TEXT,
        ram: EMPTY_DATA_TEXT,
        monitor: EMPTY_DATA_TEXT
      };
    }
  }
  return warnetStore.zones.find(z => Number(z.id) === Number(id)) || warnetStore.zones[0];
}
function getBackendProfilePayload() {
  const rootEl = document.getElementById("profile-page-root");
  let userData = window.warnetUserData || null;
  let billingData = window.warnetBillingData || null;
  if (rootEl) {
    const parsedUser = parseJsonAttr(rootEl, "user", null);
    const parsedBilling = parseJsonAttr(rootEl, "billing", null);
    if (parsedUser !== null) userData = parsedUser;
    if (parsedBilling !== null) billingData = parsedBilling;
  }
  if (!billingData && userData && typeof userData === "object") {
    billingData = userData.saldoWaktu ?? userData.saldo_waktu ?? null;
  }
  return { userData, billingData };
}
function getCurrentSession() {
  const sessEl = document.getElementById("session-info");
  const attrUsername = sessEl?.getAttribute("data-auth-username")?.trim();
  const attrRole = sessEl?.getAttribute("data-auth-role")?.trim();
  const { userData: backendUser } = getBackendProfilePayload();
  const isAdminPage =
    Boolean(document.getElementById("admin-dashboard-root")) ||
    Boolean(document.getElementById("admin-pc-body")) ||
    Boolean(document.getElementById("admin-account-body")) ||
    Boolean(document.getElementById("admin-zone-cards")) ||
    Boolean(document.getElementById("admin-billing-root")) ||
    Boolean(document.getElementById("admin-pc-root")) ||
    Boolean(document.getElementById("admin-account-root"));
  const storedUser = sessionStorage.getItem("warnet_user")?.trim();
  const storedRole = sessionStorage.getItem("warnet_role")?.trim();
  const cleanAttrRole = attrRole && !isEmptyPlaceholder(attrRole) ? attrRole.toLowerCase() : "";
  const cleanStoredRole = storedRole && !isEmptyPlaceholder(storedRole) ? storedRole.toLowerCase() : "";
  const role =
    cleanAttrRole ||
    cleanStoredRole ||
    (isAdminPage ? "admin" : "user");
  const defaultFallback = role === "admin" ? "Admin" : (role === "kasir" ? "Kasir" : "Guest");
  const username =
    (attrUsername && !isEmptyPlaceholder(attrUsername) ? attrUsername : null) ||
    (storedUser && !isEmptyPlaceholder(storedUser) ? storedUser : null) ||
    (backendUser?.username && !isEmptyPlaceholder(backendUser.username)
      ? String(backendUser.username).trim()
      : null) ||
    defaultFallback;
  return { username, role };
}
function getActiveMember() {
  const sess = getCurrentSession();
  return warnetStore.accounts.find(a => a.username === sess.username) || null;
}
function extractQuotaFromBilling(billingData) {
  const result = { 1: null, 2: null, 3: null };
  if (!billingData) return result;
  if (Array.isArray(billingData)) {
    billingData.forEach(item => {
      if (!item) return;
      const zoneVal = String(
        item.zona ?? item.zone ?? item.nama_zona ?? item.zona?.nama_zona ?? item.zona?.name ?? item.id_zona ?? ""
      ).toLowerCase();
      const rawMins = item.sisa_menit ?? item.menit ?? item.kuota ?? item.saldo ?? item.balance ?? null;
      const mins = rawMins !== null && rawMins !== undefined && String(rawMins).trim() !== ""
        ? Math.max(0, parseNumberSafe(rawMins, 0))
        : null;
      if (zoneVal === "commoner" || zoneVal === "1") result[1] = mins;
      if (zoneVal === "noble" || zoneVal === "2") result[2] = mins;
      if (zoneVal === "royalty" || zoneVal === "3") result[3] = mins;
    });
    return result;
  }
  if (typeof billingData === "object") {
    const readZone = (...keys) => {
      for (const k of keys) {
        if (k in billingData && billingData[k] !== null && billingData[k] !== undefined && String(billingData[k]).trim() !== "") {
          return Math.max(0, parseNumberSafe(billingData[k], 0));
        }
      }
      return null;
    };
    return {
      1: readZone("commoner", "sisa_commoner", "quota_commoner", 1),
      2: readZone("noble", "sisa_noble", "quota_noble", 2),
      3: readZone("royalty", "sisa_royalty", "quota_royalty", 3)
    };
  }
  return result;
}
function resolveActivePcFromUser(backendUser, backendBilling, fallbackPc) {
  const sesi = backendUser?.sesiBermain ?? backendUser?.sesi_bermain ?? null;
  let sesiPc = null;
  if (Array.isArray(sesi)) {
    const activeItem = sesi.find(item => {
      const st = String(item?.status ?? "").toLowerCase();
      const endAt = item?.waktu_selesai ?? item?.selesai ?? item?.end_at ?? null;
      return ["aktif", "berjalan", "digunakan", "terkunci", "active"].includes(st) || endAt === null;
    }) || sesi[sesi.length - 1];
    sesiPc = activeItem?.id_pc ?? activeItem?.pc_id ?? activeItem?.pc?.id_pc ?? activeItem?.pc?.id ?? null;
  } else if (sesi && typeof sesi === "object") {
    sesiPc = sesi.id_pc ?? sesi.pc_id ?? sesi.pc?.id_pc ?? sesi.pc?.id ?? null;
  }
  return (
    sesiPc ??
    backendUser?.active_pc ??
    backendUser?.activePc ??
    backendUser?.id_pc ??
    backendBilling?.id_pc ??
    backendBilling?.pc_id ??
    fallbackPc ??
    null
  );
}
function getResolvedProfileMember() {
  const { userData: backendUser, billingData: backendBilling } = getBackendProfilePayload();
  if (backendUser && typeof backendUser === "object") {
    return {
      id: backendUser.id_akun ?? backendUser.id ?? EMPTY_DATA_TEXT,
      username: backendUser.username ?? EMPTY_DATA_TEXT,
      name: backendUser.name ?? backendUser.nama ?? EMPTY_DATA_TEXT,
      phone: backendUser.phone ?? backendUser.no_hp ?? backendUser.telepon ?? EMPTY_DATA_TEXT,
      activePc: resolveActivePcFromUser(backendUser, backendBilling, null),
      quota: extractQuotaFromBilling(backendBilling)
    };
  }
  const fallbackMember = getActiveMember();
  if (!fallbackMember) return null;
  return {
    id: fallbackMember.id,
    username: fallbackMember.username,
    name: fallbackMember.name,
    phone: fallbackMember.phone,
    activePc: fallbackMember.activePc,
    quota: { 1: null, 2: null, 3: null }
  };
}
function openModal(title, fieldsHtml, onSubmit) {
  const backdrop = document.getElementById("modal-backdrop");
  if (!backdrop) return;
  const titleEl = document.getElementById("modal-title");
  if (titleEl) titleEl.textContent = title;
  const form = document.getElementById("modal-form");
  if (!form) return;
  form.innerHTML = fieldsHtml;
  backdrop.classList.remove("hidden");
  form.onsubmit = function(e) {
    e.preventDefault();
    onSubmit(new FormData(form));
    closeModal();
  };
}
function closeModal() {
  const backdrop = document.getElementById("modal-backdrop");
  if (backdrop) backdrop.classList.add("hidden");
}
document.addEventListener("submit", function(event) {
  const form = event.target.closest("form");
  if (!form) return;
  const submitter = event.submitter || document.activeElement;
  const isDeleteSubmitter = submitter && isTableDeleteElement(submitter);
  const methodInput = form.querySelector('input[name="_method"]');
  const isDeleteForm =
    hasDeleteConfirmAttr(form) ||
    isDeleteSubmitter ||
    (methodInput && String(methodInput.value).toUpperCase() === "DELETE");
  if (isDeleteForm) {
    if (form.dataset.confirmHandled === "1") {
      delete form.dataset.confirmHandled;
    } else {
      const msg = isDeleteSubmitter ? getDeleteConfirmMessage(submitter) : getDeleteConfirmMessage(form);
      if (!window.confirm(msg)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
    }
  }
  if (event.defaultPrevented) return;
  const flashMsg = form.getAttribute("data-flash");
  const isModalForm = form.id === "modal-form";
  if (!isModalForm && form.getAttribute("action")) {
    showFlashMessage(flashMsg || "Data formulir sedang dikirim...", "success");
  }
}, true);
document.addEventListener("click", function(event) {
  const trigger = event.target.closest(
    "button, a, [data-action='delete'], [data-confirm], [confirm]"
  );
  if (!trigger) return;
  const hasConfirm = hasDeleteConfirmAttr(trigger);
  const isTableDel = isTableDeleteElement(trigger);
  if (!hasConfirm && !isTableDel) return;
  const parentForm = trigger.closest("form");
  if (parentForm && (trigger.tagName === "BUTTON" || trigger.tagName === "INPUT") && (!trigger.type || trigger.type.toLowerCase() === "submit")) {
    return;
  }
  const inlineClick = String(trigger.getAttribute("onclick") || "");
  if (inlineClick.includes("deletePackage(")) return;
  const msg = getDeleteConfirmMessage(trigger);
  if (!window.confirm(msg)) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  const formEl = trigger.closest ? trigger.closest("form") : null;
  if (formEl) {
    formEl.dataset.confirmHandled = "1";
    setTimeout(() => {
      if (formEl && formEl.dataset) delete formEl.dataset.confirmHandled;
    }, 1000);
  }
}, true);
function ensureTableDeleteConfirms() {
  document.querySelectorAll("table button, table a, table [role='button']").forEach(el => {
    const label = (el.textContent || "").trim().toLowerCase();
    const isDeleteBtn =
      hasDeleteConfirmAttr(el) ||
      label === "hapus" ||
      label === "delete" ||
      el.classList.contains("btn-danger") ||
      el.dataset.action === "delete";
    if (!isDeleteBtn) return;
    const msg = getDeleteConfirmMessage(el);
    if (!el.hasAttribute("data-confirm")) {
      el.setAttribute("data-confirm", msg);
    }
    if (!el.hasAttribute("confirm")) {
      el.setAttribute("confirm", msg);
    }
    const parentForm = el.closest("form");
    if (parentForm) {
      if (!parentForm.hasAttribute("data-confirm")) {
        parentForm.setAttribute("data-confirm", msg);
      }
      if (!parentForm.hasAttribute("confirm")) {
        parentForm.setAttribute("confirm", msg);
      }
    }
  });
}
document.addEventListener("DOMContentLoaded", function() {
  const bladeFlashSuccess = document.querySelector("[data-flash-success]")?.getAttribute("data-flash-success");
  const bladeFlashError = document.querySelector("[data-flash-error]")?.getAttribute("data-flash-error");
  if (bladeFlashSuccess) showFlashMessage(bladeFlashSuccess, "success");
  if (bladeFlashError) showFlashMessage(bladeFlashError, "error");
  const cancelBtn = document.getElementById("modal-cancel");
  if (cancelBtn) cancelBtn.addEventListener("click", closeModal);
  const sessEl = document.getElementById("session-info");
  const bladeUsername = sessEl?.getAttribute("data-auth-username")?.trim();
  const bladeRole = sessEl?.getAttribute("data-auth-role")?.trim();
  const initialSessText = sessEl?.textContent?.trim() || "";
  if (bladeUsername && !isEmptyPlaceholder(bladeUsername)) {
    sessionStorage.setItem("warnet_user", bladeUsername);
  }
  if (bladeRole && !isEmptyPlaceholder(bladeRole)) {
    sessionStorage.setItem("warnet_role", bladeRole);
  }
  const sess = getCurrentSession();
  const sessInfo = document.getElementById("session-info");
  if (sessInfo) {
    const hasBladeText =
      initialSessText !== "" &&
      !initialSessText.toLowerCase().includes(EMPTY_DATA_TEXT.toLowerCase()) &&
      !initialSessText.toLowerCase().includes("member (guest)");
    const hasResolvedIdentity =
      (bladeUsername && !isEmptyPlaceholder(bladeUsername)) ||
      (sessionStorage.getItem("warnet_user") && !isEmptyPlaceholder(sessionStorage.getItem("warnet_user"))) ||
      ["admin", "kasir"].includes(sess.role);
    if (hasResolvedIdentity || !hasBladeText) {
      if (sess.role === "admin") {
        sessInfo.textContent = `Admin (${sess.username})`;
      } else if (sess.role === "kasir") {
        sessInfo.textContent = `Kasir (${sess.username})`;
      } else {
        sessInfo.textContent = `Member (${sess.username})`;
      }
    } else {
      sessInfo.textContent = initialSessText;
    }
  }
  const logoutBtn = document.getElementById("logout-btn");
  const logoutForm = document.getElementById("logout-form");
  if (logoutBtn && logoutForm) {
    logoutBtn.addEventListener("click", function() {
      sessionStorage.removeItem("warnet_user");
      sessionStorage.removeItem("warnet_role");
      showFlashMessage("Berhasil keluar dari sesi.", "success");
      logoutForm.submit();
    });
  }
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
      const loginUserEl = document.getElementById("login-username");
      const username = loginUserEl ? loginUserEl.value.trim() : "";
      const lowerUser = username.toLowerCase();
      const role = lowerUser === "admin"
        ? "admin"
        : (lowerUser.includes("kasir") ? "kasir" : "user");
      if (username) sessionStorage.setItem("warnet_user", username);
      sessionStorage.setItem("warnet_role", role);
      if (!loginForm.getAttribute("action")) {
        e.preventDefault();
        showFlashMessage(`Login berhasil sebagai ${username || "member"}.`, "success");
        window.location.href = (role === "admin" || role === "kasir") ? "/admin/manajemen-pc" : "/denah-pc";
      }
    });
  }
  if (document.getElementById("denah-grid")) initDenahPage();
  if (document.getElementById("billing-packages") || document.getElementById("billing-page-root")) initBillingPage();
  if (document.getElementById("quota-commoner")) initProfilePage();
  if (document.getElementById("admin-pc-body")) initAdminPcPage();
  if (document.getElementById("admin-account-body")) initAdminAccountPage();
  if (document.getElementById("admin-zone-cards")) initAdminBillingPage();
  ensureTableDeleteConfirms();
});
function initDenahPage() {
  const filterBtns = document.querySelectorAll("[data-zone-filter]");
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(item => {
        item.classList.remove("btn-primary");
        item.classList.add("btn-secondary");
      });
      btn.classList.remove("btn-secondary");
      btn.classList.add("btn-primary");
      warnetStore.zoneFilter = btn.dataset.zoneFilter;
      renderDenah();
    });
  });
  const onlyAvail = document.getElementById("only-available-check");
  if (onlyAvail) {
    onlyAvail.addEventListener("change", e => {
      warnetStore.onlyAvailable = e.target.checked;
      renderDenah();
    });
  }
  renderDenah();
}
function getStatusBadgeClass(statusText) {
  const st = String(statusText || "").trim().toLowerCase();
  if (st.includes("tersedia") || st.includes("kosong")) return "badge-green";
  if (st.includes("terkunci") || st.includes("locked")) return "badge-amber";
  if (st.includes("digunakan") || st.includes("terpakai") || st.includes("aktif")) return "badge-blue";
  if (st.includes("maintenance") || st.includes("rusak") || st.includes("perbaikan")) return "badge-red";
  return "badge-secondary";
}
function getPcCardStatusClass(statusText) {
  const st = String(statusText || "").trim().toLowerCase();
  if (st.includes("tersedia") || st.includes("kosong")) return "pc-status-available";
  if (st.includes("terkunci") || st.includes("locked")) return "pc-status-locked";
  if (st.includes("digunakan") || st.includes("terpakai") || st.includes("aktif")) return "pc-status-occupied";
  if (st.includes("maintenance") || st.includes("rusak") || st.includes("perbaikan")) return "pc-status-maintenance";
  return "pc-status-unknown";
}
function renderDenah() {
  const { pcs } = getResolvedDenahData();
  const filtered = pcs.filter(pc => {
    const zone = getZoneById(pc.zoneId);
    const matchZone = warnetStore.zoneFilter === "ALL" || zone.name === warnetStore.zoneFilter;
    const matchAvail = !warnetStore.onlyAvailable || String(pc.status).toLowerCase() === "tersedia";
    return matchZone && matchAvail;
  });
  const totalCountEl = document.getElementById("denah-total-pc");
  if (totalCountEl) {
    const isFiltered = warnetStore.zoneFilter !== "ALL" || warnetStore.onlyAvailable;
    totalCountEl.textContent = isFiltered
      ? `${filtered.length} dari ${pcs.length} PC`
      : `${pcs.length} PC`;
  }
  const statusGroups = {};
  pcs.forEach(pc => {
    const label = !isEmptyPlaceholder(pc.status) ? String(pc.status).trim() : EMPTY_DATA_TEXT;
    statusGroups[label] = (statusGroups[label] || 0) + 1;
  });
  const summaryEl = document.getElementById("denah-summary");
  if (summaryEl) {
    const totalBadge = `<span class="badge badge-blue">Total: ${pcs.length} PC</span>`;
    const perStatusBadges = Object.entries(statusGroups).map(([stLabel, count]) => {
      return `<span class="badge ${getStatusBadgeClass(stLabel)}">${count} ${stLabel}</span>`;
    });
    summaryEl.innerHTML = [totalBadge, ...perStatusBadges].join(" ");
  }
  const gridEl = document.getElementById("denah-grid");
  if (gridEl) {
    if (filtered.length === 0) {
      gridEl.innerHTML = `<div class="card"><div class="muted">${EMPTY_DATA_TEXT}</div></div>`;
    } else {
      gridEl.innerHTML = filtered.map(pc => {
        const zone = getZoneById(pc.zoneId);
        const displayStatus = !isEmptyPlaceholder(pc.status) ? pc.status : EMPTY_DATA_TEXT;
        const badgeClass = getStatusBadgeClass(displayStatus);
        const cardStatusClass = getPcCardStatusClass(displayStatus);
        return `
          <div class="pc-card ${cardStatusClass}">
            <div class="pc-top">
              <span>${!isEmptyPlaceholder(zone?.name) ? zone.name : EMPTY_DATA_TEXT}</span>
              <span class="badge ${badgeClass}">${displayStatus}</span>
            </div>
            <div class="pc-code">${!isEmptyPlaceholder(pc.id) ? pc.id : EMPTY_DATA_TEXT}</div>
            <div class="pc-spec">${zone.cpu} • ${zone.gpu}</div>
            <div class="pc-spec mt-12">${pc.user ? "User: " + pc.user : EMPTY_DATA_TEXT}</div>
          </div>
        `;
      }).join("");
    }
  }
}
function resolvePackagePrice(pkg, zone) {
  if (pkg?.price !== null && pkg?.price !== undefined && pkg?.price !== "" && Number.isFinite(Number(pkg.price))) {
    return Number(pkg.price);
  }
  return null;
}
function getBillingQuantity() {
  const qty = parseInt(warnetStore.quantity || 1, 10);
  return Number.isFinite(qty) && qty >= 1 ? qty : 1;
}
function getEceranHours() {
  const { packages, eceran } = getResolvedBillingData();
  const zoneId = Number(warnetStore.selectedEceranZoneId);
  const match =
    eceran.find(item => Number(item.zoneId) === zoneId && item.active !== false) ||
    packages.find(
      item =>
        Number(item.zoneId) === zoneId &&
        item.active !== false &&
        String(item.name).toLowerCase().includes("reguler")
    );
  const hrs = parseInt(match?.hours ?? warnetStore.eceranHours ?? 1, 10);
  return Number.isFinite(hrs) && hrs >= 1 ? hrs : 1;
}
function getOrderDetails() {
  const { zones, packages, eceran } = getResolvedBillingData();
  const qty = getBillingQuantity();
  if (warnetStore.billingMode === "eceran") {
    const fallbackZone = warnetStore.zones.find(z => Number(z.id) === Number(warnetStore.selectedEceranZoneId)) || warnetStore.zones[0];
    const zone =
      zones.find(z => Number(z.id) === Number(warnetStore.selectedEceranZoneId)) ||
      zones[0] ||
      fallbackZone;
    const zoneName = !isEmptyPlaceholder(zone?.name)
      ? zone.name
      : (!isEmptyPlaceholder(fallbackZone?.name) ? fallbackZone.name : EMPTY_DATA_TEXT);
    const matchedItem =
      eceran.find(item => Number(item.zoneId) === Number(zone?.id) && item.active !== false) ||
      packages.find(
        item =>
          Number(item.zoneId) === Number(zone?.id) &&
          item.active !== false &&
          String(item.name).toLowerCase().includes("reguler")
      ) ||
      null;
    const hours = Math.max(1, parseNumberSafe(matchedItem?.hours, getEceranHours()));
    const rawItemPrice = matchedItem?.price;
    const itemPrice = rawItemPrice !== null && rawItemPrice !== undefined && String(rawItemPrice).trim() !== ""
      ? Number(rawItemPrice)
      : null;
    const rawZoneRate = zone?.ratePerHour;
    const zoneRate = rawZoneRate !== null && rawZoneRate !== undefined && String(rawZoneRate).trim() !== ""
      ? Number(rawZoneRate)
      : null;
    const fallbackRate = fallbackZone?.ratePerHour !== undefined ? Number(fallbackZone.ratePerHour) : 0;
    let unitPrice = 0;
    if (itemPrice !== null && Number.isFinite(itemPrice) && itemPrice > 0) {
      unitPrice = itemPrice;
    } else if (zoneRate !== null && Number.isFinite(zoneRate) && zoneRate > 0) {
      unitPrice = zoneRate;
    } else if (Number.isFinite(fallbackRate) && fallbackRate > 0) {
      unitPrice = fallbackRate;
    }
    return {
      mode: "eceran",
      zoneId: zone?.id ?? "",
      zoneName,
      pkg: matchedItem,
      hours,
      qty,
      unitPrice,
      unitPriceLabel: formatRupiah(unitPrice),
      label: matchedItem ? `${matchedItem.name} (${hours} Jam)` : `${zoneName} Reguler ${hours} Jam`,
      total: unitPrice * qty,
      minutes: hours * 60 * qty
    };
  }
  const activePkgs = packages.filter(p => p.active);
  const pkg =
    activePkgs.find(p => p.id === Number(warnetStore.selectedPackageId)) ||
    activePkgs[0] ||
    packages[0] ||
    warnetStore.packages[0];
  const matchedZone =
    zones.find(z => Number(z.id) === Number(pkg?.zoneId)) ||
    warnetStore.zones.find(z => Number(z.id) === Number(pkg?.zoneId)) ||
    null;
  const zoneName = !isEmptyPlaceholder(matchedZone?.name)
    ? matchedZone.name
    : (!isEmptyPlaceholder(pkg?.zoneName) ? pkg.zoneName : EMPTY_DATA_TEXT);
  const pkgHours = Math.max(1, parseNumberSafe(pkg?.hours, 1));
  const unitPrice = resolvePackagePrice(pkg, matchedZone) ?? 0;
  return {
    mode: "paket",
    zoneId: matchedZone?.id ?? pkg?.zoneId ?? "",
    zoneName,
    pkg,
    hours: pkgHours,
    qty,
    unitPrice,
    unitPriceLabel: formatRupiah(unitPrice),
    label: pkg ? `${pkg.name} (${pkgHours} Jam)` : EMPTY_DATA_TEXT,
    total: unitPrice * qty,
    minutes: pkgHours * 60 * qty
  };
}
function syncEceranZoneCards(zones, packages, eceran) {
  document.querySelectorAll(".eceran-zone-card").forEach(card => {
    const zoneId = Number(card.dataset.zoneId);
    card.classList.toggle("active", zoneId === Number(warnetStore.selectedEceranZoneId));
    const zone = zones.find(z => Number(z.id) === zoneId);
    const fallbackZone = warnetStore.zones.find(z => Number(z.id) === zoneId);
    const matchedItem =
      eceran.find(item => Number(item.zoneId) === zoneId && item.active !== false) ||
      packages.find(
        item =>
          Number(item.zoneId) === zoneId &&
          item.active !== false &&
          String(item.name).toLowerCase().includes("reguler")
      ) ||
      null;
    const itemPrice = matchedItem?.price !== null && matchedItem?.price !== undefined
      ? Number(matchedItem.price)
      : null;
    const zoneRate = zone?.ratePerHour !== null && zone?.ratePerHour !== undefined
      ? Number(zone.ratePerHour)
      : null;
    const fallbackRate = fallbackZone?.ratePerHour !== undefined ? Number(fallbackZone.ratePerHour) : 0;
    const rate = (itemPrice !== null && Number.isFinite(itemPrice) && itemPrice > 0)
      ? itemPrice
      : ((zoneRate !== null && Number.isFinite(zoneRate) && zoneRate > 0) ? zoneRate : fallbackRate);
    const priceEl =
      card.querySelector("[data-eceran-rate], .eceran-rate, .zone-rate") ||
      Array.from(card.querySelectorAll("div")).find(el => /\/\s*jam/i.test(el.textContent || ""));
    if (priceEl && rate > 0) {
      priceEl.textContent = `${formatRupiah(rate)} / jam`;
    }
    if (rate > 0) {
      card.dataset.rate = String(rate);
    }
  });
}
window.setBillingMode = function(mode) {
  warnetStore.billingMode = mode === "eceran" ? "eceran" : "paket";
  const paketSec = document.getElementById("billing-paket-section");
  const eceranSec = document.getElementById("billing-eceran-section");
  const modePaketBtn = document.getElementById("mode-paket-btn");
  const modeEceranBtn = document.getElementById("mode-eceran-btn");
  const modeInput = document.getElementById("billing-mode");
  if (paketSec) paketSec.style.display = warnetStore.billingMode === "paket" ? "" : "none";
  if (eceranSec) eceranSec.style.display = warnetStore.billingMode === "eceran" ? "" : "none";
  if (modeInput) modeInput.value = warnetStore.billingMode;
  modePaketBtn?.classList.toggle("btn-primary", warnetStore.billingMode === "paket");
  modePaketBtn?.classList.toggle("btn-secondary", warnetStore.billingMode !== "paket");
  modeEceranBtn?.classList.toggle("btn-primary", warnetStore.billingMode === "eceran");
  modeEceranBtn?.classList.toggle("btn-secondary", warnetStore.billingMode !== "eceran");
  if (warnetStore.billingMode === "eceran") {
    const firstCard = document.querySelector(".eceran-zone-card");
    const activeCard =
      document.querySelector(`.eceran-zone-card[data-zone-id="${warnetStore.selectedEceranZoneId}"]`) ||
      firstCard;
    if (activeCard) {
      window.selectEceranZone(activeCard);
      return;
    }
  }
  renderBilling();
};
window.selectEceranZone = function(el) {
  if (!el) return;
  document.querySelectorAll(".eceran-zone-card").forEach(c => c.classList.remove("active"));
  el.classList.add("active");
  warnetStore.billingMode = "eceran";
  warnetStore.selectedEceranZoneId = parseNumberSafe(el.dataset.zoneId, 1);
  renderBilling();
};
window.recalcBillingSummary = function() {
  warnetStore.eceranHours = getEceranHours();
  const qtyInput = document.getElementById("billing-qty-input");
  if (qtyInput) {
    const qty = parseInt(qtyInput.value || 1, 10);
    warnetStore.quantity = Number.isFinite(qty) && qty >= 1 ? qty : 1;
  }
  syncBillingHiddenInputs();
  updateBillingSummaryText();
};
function initBillingPage() {
  const rootEl = document.getElementById("billing-page-root");
  const { zones, packages } = getResolvedBillingData();
  const activePkgs = packages.filter(p => p.active);
  const initialPkgId = parseNumberSafe(rootEl?.dataset?.selectedPackage, NaN);
  if (Number.isFinite(initialPkgId) && activePkgs.some(p => p.id === initialPkgId)) {
    warnetStore.selectedPackageId = initialPkgId;
  } else if (activePkgs.length > 0 && !activePkgs.some(p => p.id === Number(warnetStore.selectedPackageId))) {
    warnetStore.selectedPackageId = activePkgs[0].id;
  }
  if (zones.length > 0 && !zones.some(z => Number(z.id) === Number(warnetStore.selectedEceranZoneId))) {
    warnetStore.selectedEceranZoneId = zones[0].id;
  }
  const qtyInput = document.getElementById("billing-qty-input");
  const initialQty = parseInt(qtyInput?.value || rootEl?.dataset?.qty || warnetStore.quantity || 1, 10);
  warnetStore.quantity = Number.isFinite(initialQty) && initialQty >= 1 ? initialQty : 1;
  const qtyMinusBtn = document.getElementById("qty-minus");
  const qtyPlusBtn = document.getElementById("qty-plus");
  const payBtn = document.getElementById("pay-billing-btn");
  const billingForm = payBtn ? payBtn.closest("form") : null;
  if (qtyMinusBtn) {
    qtyMinusBtn.addEventListener("click", () => {
      if (getBillingQuantity() > 1) {
        warnetStore.quantity = getBillingQuantity() - 1;
        renderBilling();
      }
    });
  }
  if (qtyPlusBtn) {
    qtyPlusBtn.addEventListener("click", () => {
      warnetStore.quantity = getBillingQuantity() + 1;
      renderBilling();
    });
  }
  if (qtyInput) {
    qtyInput.addEventListener("input", e => {
      const val = parseInt(e.target.value, 10);
      warnetStore.quantity = Number.isFinite(val) && val >= 1 ? val : 1;
      syncBillingHiddenInputs();
      updateBillingSummaryText();
    });
    qtyInput.addEventListener("change", e => {
      const val = parseInt(e.target.value, 10);
      warnetStore.quantity = Number.isFinite(val) && val >= 1 ? val : 1;
      renderBilling();
    });
  }
  if (payBtn) {
    payBtn.addEventListener("click", () => {
      syncBillingHiddenInputs();
      if (!billingForm || !billingForm.getAttribute("action")) {
        showFlashMessage("Pesanan billing berhasil diproses.", "success");
        window.location.href = "/profile";
      }
    });
  }
  renderBilling();
}
function syncBillingHiddenInputs() {
  const order = getOrderDetails();
  const modeInput = document.getElementById("billing-mode");
  const zoneInput = document.getElementById("billing-zone-id");
  const pkgInput = document.getElementById("billing-package-id");
  const hoursInput = document.getElementById("billing-hours-hidden");
  const qtyHiddenInput = document.getElementById("billing-qty-hidden");
  const quantityHiddenInput = document.getElementById("billing-quantity-hidden");
  const totalInput = document.getElementById("billing-total-price");
  if (modeInput) modeInput.value = order.mode;
  if (zoneInput) zoneInput.value = order.zoneId;
  if (pkgInput) pkgInput.value = order.mode === "eceran" ? (order.pkg ? order.pkg.id : "") : (order.pkg ? order.pkg.id : "");
  if (hoursInput) hoursInput.value = order.hours;
  if (qtyHiddenInput) qtyHiddenInput.value = order.qty;
  if (quantityHiddenInput) quantityHiddenInput.value = order.qty;
  if (totalInput) totalInput.value = order.total;
}
function updateBillingSummaryText() {
  const order = getOrderDetails();
  const sumZoneEl = document.getElementById("summary-zone");
  const sumPkgEl = document.getElementById("summary-package");
  const sumUnitEl = document.getElementById("summary-unit-price");
  const sumTotalEl = document.getElementById("summary-total");
  if (sumPkgEl) sumPkgEl.textContent = order.label;
  if (sumZoneEl) sumZoneEl.textContent = order.zoneName;
  if (sumUnitEl) sumUnitEl.textContent = order.unitPriceLabel;
  if (sumTotalEl) sumTotalEl.textContent = `${formatRupiah(order.total)} (${order.qty}x)`;
}
function renderBilling() {
  const { zones, packages, eceran } = getResolvedBillingData();
  const pkgsEl = document.getElementById("billing-packages");
  if (pkgsEl) {
    const activePkgs = packages.filter(p => p.active);
    if (activePkgs.length === 0) {
      pkgsEl.innerHTML = `<div class="card"><div class="muted">${EMPTY_DATA_TEXT}</div></div>`;
    } else {
      pkgsEl.innerHTML = activePkgs.map(p => {
        const isSelected = warnetStore.billingMode === "paket" && p.id === Number(warnetStore.selectedPackageId);
        const matchedZone = zones.find(z => Number(z.id) === Number(p.zoneId)) || null;
        const zoneBadge = !isEmptyPlaceholder(matchedZone?.name)
          ? matchedZone.name
          : (!isEmptyPlaceholder(p.zoneName) ? p.zoneName : "");
        const pkgPrice = resolvePackagePrice(p, matchedZone);
        const priceLabel = pkgPrice !== null ? formatRupiah(pkgPrice) : EMPTY_DATA_TEXT;
        return `
          <div class="card selectable ${isSelected ? "selected" : ""}" data-select-pkg="${p.id}">
            ${zoneBadge ? `<span class="badge badge-blue" style="margin-bottom:8px; display:inline-block;">${zoneBadge}</span>` : ""}
            <div style="font-weight:bold;">${p.name}</div>
            <div class="muted mt-12">${p.hours !== null && p.hours !== undefined ? `${p.hours} Jam` : EMPTY_DATA_TEXT}</div>
            <div style="color:#34d399; font-weight:bold; margin-top:8px;">${priceLabel}</div>
          </div>
        `;
      }).join("");
    }
  }
  const qtyInput = document.getElementById("billing-qty-input");
  if (qtyInput && document.activeElement !== qtyInput) {
    qtyInput.value = String(getBillingQuantity());
  }
  syncEceranZoneCards(zones, packages, eceran);
  document.querySelectorAll("[data-select-pkg]").forEach(el => {
    el.addEventListener("click", () => {
      warnetStore.billingMode = "paket";
      warnetStore.selectedPackageId = Number(el.dataset.selectPkg);
      const paketSec = document.getElementById("billing-paket-section");
      const eceranSec = document.getElementById("billing-eceran-section");
      const modePaketBtn = document.getElementById("mode-paket-btn");
      const modeEceranBtn = document.getElementById("mode-eceran-btn");
      if (paketSec) paketSec.style.display = "";
      if (eceranSec) eceranSec.style.display = "none";
      modePaketBtn?.classList.add("btn-primary");
      modePaketBtn?.classList.remove("btn-secondary");
      modeEceranBtn?.classList.remove("btn-primary");
      modeEceranBtn?.classList.add("btn-secondary");
      renderBilling();
    });
  });
  updateBillingSummaryText();
  syncBillingHiddenInputs();
}
function initProfilePage() {
  const lockBtn = document.getElementById("remote-logout-btn");
  if (lockBtn) {
    lockBtn.addEventListener("click", () => {
      const member = getResolvedProfileMember();
      if (member && member.activePc) {
        const pc = warnetStore.pcs.find(p => p.id === member.activePc);
        if (pc) {
          pc.status = "Terkunci";
        }
        showFlashMessage(`Sesi pada unit ${member.activePc} dikunci.`, "success");
        renderProfile();
      }
    });
  }
  renderProfile();
}
function renderProfile() {
  const member = getResolvedProfileMember();
  if (!member) return;
  const { pcs } = getResolvedDenahData();
  const activePcObj = member.activePc
    ? pcs.find(p => p.id === member.activePc)
    : null;
  const profileNameEl = document.getElementById("profile-name");
  const profileMetaEl = document.getElementById("profile-meta");
  const quotaCommonerEl = document.getElementById("quota-commoner");
  const quotaNobleEl = document.getElementById("quota-noble");
  const quotaRoyaltyEl = document.getElementById("quota-royalty");
  const activeSessionEl = document.getElementById("active-session-text");
  const historyBodyEl = document.getElementById("user-history-body");
  if (profileNameEl) {
    profileNameEl.textContent = !isEmptyPlaceholder(member.name) ? member.name : EMPTY_DATA_TEXT;
  }
  if (profileMetaEl) {
    const uText = !isEmptyPlaceholder(member.username) ? `@${member.username}` : EMPTY_DATA_TEXT;
    const idText = !isEmptyPlaceholder(member.id) ? `ID: ${member.id}` : EMPTY_DATA_TEXT;
    const phText = !isEmptyPlaceholder(member.phone) ? member.phone : EMPTY_DATA_TEXT;
    profileMetaEl.textContent = `${uText} • ${idText} • ${phText}`;
  }
  if (quotaCommonerEl) quotaCommonerEl.textContent = formatProfileQuotaMinutes(member.quota[1]);
  if (quotaNobleEl) quotaNobleEl.textContent = formatProfileQuotaMinutes(member.quota[2]);
  if (quotaRoyaltyEl) quotaRoyaltyEl.textContent = formatProfileQuotaMinutes(member.quota[3]);
  if (activeSessionEl) {
    if (!member.activePc || isEmptyPlaceholder(member.activePc)) {
      activeSessionEl.textContent = EMPTY_DATA_TEXT;
    } else if (activePcObj && String(activePcObj.status).toLowerCase() === "terkunci") {
      activeSessionEl.textContent = `Unit ${member.activePc} sedang terkunci`;
    } else {
      activeSessionEl.textContent = `Sedang terhubung di unit ${member.activePc}`;
    }
  }
  if (historyBodyEl) {
    const allTx = getResolvedProfileTransactions();
    const isFromProfileBackend = allTx.length > 0 && allTx[0]._fromProfileBackend;
    const targetUsername = String(member.username || "").trim().toLowerCase();
    const targetId = String(member.id ?? "").trim().toLowerCase();
    const userTx = isFromProfileBackend
      ? allTx
      : allTx.filter(t => {
          const candidates = [
            t.member,
            t.ownerUsername,
            t.ownerId,
            t._raw?.username,
            t._raw?.id_akun,
            t._raw?.id_akun_pelanggan,
            t._raw?.user_id
          ]
            .filter(v => v !== null && v !== undefined && !isEmptyPlaceholder(v))
            .map(v => String(v).trim().toLowerCase());
          if (candidates.length === 0) {
            return false;
          }
          const matchUser = targetUsername && candidates.includes(targetUsername);
          const matchId = targetId && !isEmptyPlaceholder(targetId) && candidates.includes(targetId);
          return matchUser || matchId;
        });
    if (userTx.length === 0) {
      historyBodyEl.innerHTML = `<tr><td colspan="5" class="muted">${EMPTY_DATA_TEXT}</td></tr>`;
    } else {
      historyBodyEl.innerHTML = userTx.map(t => `
        <tr>
          <td>${!isEmptyPlaceholder(t.id) ? t.id : EMPTY_DATA_TEXT}</td>
          <td>${!isEmptyPlaceholder(t.time) ? t.time : EMPTY_DATA_TEXT}</td>
          <td>${!isEmptyPlaceholder(t.label) ? t.label : EMPTY_DATA_TEXT}</td>
          <td>${!isEmptyPlaceholder(t.method) ? t.method : EMPTY_DATA_TEXT}</td>
          <td>${t.amount !== null && t.amount !== undefined && Number.isFinite(Number(t.amount)) ? formatRupiah(t.amount) : EMPTY_DATA_TEXT}</td>
        </tr>
      `).join("");
    }
  }
}
function initAdminPcPage() {
  const searchEl = document.getElementById("admin-pc-search");
  const statusEl = document.getElementById("admin-pc-status");
  if (searchEl) searchEl.addEventListener("input", renderAdminPc);
  if (statusEl) statusEl.addEventListener("change", renderAdminPc);
  renderAdminPc();
}
function renderAdminPcStatsOnly() {
  const { pcs } = getResolvedAdminPcData();
  const statsEl = document.getElementById("admin-pc-stats");
  if (!statsEl) return;
  const total = pcs.length;
  const groups = {};
  pcs.forEach(p => {
    const st = !isEmptyPlaceholder(p.status) ? String(p.status).trim() : EMPTY_DATA_TEXT;
    groups[st] = (groups[st] || 0) + 1;
  });
  const extraCards = Object.entries(groups).map(([stLabel, count]) => {
    return `<div class="card"><div class="muted">${stLabel}</div><div class="stat-val">${count} Unit</div></div>`;
  });
  statsEl.innerHTML = `
    <div class="card"><div class="muted">Total PC</div><div class="stat-val">${total} Unit</div></div>
    ${extraCards.join("")}
  `;
}
function filterAdminPcTableRows() {
  const searchEl = document.getElementById("admin-pc-search");
  const statusEl = document.getElementById("admin-pc-status");
  const q = searchEl ? searchEl.value.trim().toLowerCase() : "";
  const st = statusEl ? statusEl.value : "ALL";
  const bodyEl = document.getElementById("admin-pc-body");
  if (!bodyEl) return;
  const rows = bodyEl.querySelectorAll("tr");
  rows.forEach(tr => {
    const text = tr.textContent.toLowerCase();
    const matchQuery = !q || text.includes(q);
    const rowStatus = (tr.getAttribute("data-status") || "").trim().toLowerCase();
    const targetStatus = String(st).trim().toLowerCase();
    const matchStatus =
      st === "ALL" ||
      (rowStatus !== "" ? rowStatus === targetStatus : text.includes(targetStatus));
    tr.style.display = matchQuery && matchStatus ? "" : "none";
  });
}
function renderAdminPc() {
  renderAdminPcStatsOnly();
  filterAdminPcTableRows();
  ensureTableDeleteConfirms();
}
function syncTopupForm(form) {
  if (!form) return;
  const select = form.querySelector(".topup-paket-select");
  const selectedOption = select?.options?.[select.selectedIndex];
  if (!selectedOption || !selectedOption.value) return;
  const qtyInput = form.querySelector(".topup-qty-input, input[name='qty'], input[name='quantity']");
  const hoursInput = form.querySelector(".topup-hours-input, input[name='durasi_jam']");
  const zonaField = form.querySelector("select[name='id_zona'], input[name='id_zona']");
  const totalPriceInput = form.querySelector("input[name='total_harga'], input[name='nominal']");
  const previewEl = form.querySelector(".topup-summary-preview");
  const qty = Math.max(1, parseInt(qtyInput?.value || "1", 10) || 1);
  const baseHours = Math.max(0, parseInt(selectedOption.getAttribute("data-hours") || "0", 10) || 0);
  const unitPrice = Math.max(0, parseInt(selectedOption.getAttribute("data-price") || "0", 10) || 0);
  const zonaId = selectedOption.getAttribute("data-zona");
  if (qtyInput && document.activeElement !== qtyInput) {
    qtyInput.value = String(qty);
  }
  if (zonaField && zonaId) {
    zonaField.value = zonaId;
  }
  if (hoursInput && baseHours > 0) {
    hoursInput.value = String(baseHours * qty);
  }
  if (totalPriceInput) {
    totalPriceInput.value = String(unitPrice * qty);
  }
  if (previewEl) {
    const totalHours = baseHours * qty;
    previewEl.textContent = `${totalHours} Jam • ${formatRupiah(unitPrice * qty)} (${qty}x)`;
  }
}
function initAdminAccountPage() {
  const searchEl = document.getElementById("admin-account-search");
  if (searchEl) searchEl.addEventListener("input", renderAdminAccounts);
  const handleTopupUpdate = function (e) {
    const target = e.target;
    if (!target || !target.classList) return;
    if (
      !target.classList.contains("topup-paket-select") &&
      !target.classList.contains("topup-qty-input") &&
      target.name !== "qty" &&
      target.name !== "quantity"
    ) {
      return;
    }
    syncTopupForm(target.closest("form"));
  };
  document.addEventListener("change", handleTopupUpdate);
  document.addEventListener("input", handleTopupUpdate);
  document.querySelectorAll("form .topup-paket-select").forEach(select => {
    syncTopupForm(select.closest("form"));
  });
  renderAdminAccounts();
}
function renderAdminAccounts() {
  const searchEl = document.getElementById("admin-account-search");
  const q = searchEl ? searchEl.value.trim().toLowerCase() : "";
  const bodyEl = document.getElementById("admin-account-body");
  if (bodyEl) {
    const rows = bodyEl.querySelectorAll("tr");
    rows.forEach(tr => {
      const text = tr.textContent.toLowerCase();
      tr.style.display = !q || text.includes(q) ? "" : "none";
    });
  }
  ensureTableDeleteConfirms();
}
function initAdminBillingPage() {
  renderAdminBilling();
}
window.openAddPackageModal = function() {
  const { zones } = getResolvedBillingData();
  const rootEl = document.getElementById("admin-billing-root");
  const storeUrl = rootEl?.dataset?.storePackageUrl || "";
  const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";
  const zoneOptionsHtml = zones.length > 0
    ? zones.map(z => `<option value="${z.id}">${!isEmptyPlaceholder(z.name) ? z.name : `Zona ${z.id}`}</option>`).join("")
    : `<option value="1">Commoner</option>`;
  openModal("Tambah Paket Billing", `
    <div class="form-group">
      <label>Nama Paket</label>
      <input name="nama_paket" class="form-control" placeholder="Contoh: Paket Malam" required>
    </div>
    <div class="form-group">
      <label>Zona</label>
      <select name="id_zona" class="form-control" required>${zoneOptionsHtml}</select>
    </div>
    <div class="form-group">
      <label>Durasi (Jam)</label>
      <input name="durasi_jam" type="number" min="1" class="form-control" value="2" required>
    </div>
    <div class="form-group">
      <label>Harga (Rp)</label>
      <input name="harga_paket" type="number" min="0" class="form-control" value="15000" required>
    </div>
    <div class="form-group">
      <label>Status</label>
      <select name="status_aktif" class="form-control">
        <option value="1">Aktif</option>
        <option value="0">Nonaktif</option>
      </select>
    </div>
  `, async fd => {
    const nameVal = String(fd.get("nama_paket") || "").trim() || EMPTY_DATA_TEXT;
    const zoneIdVal = parseNumberSafe(fd.get("id_zona"), 1);
    const hoursVal = Math.max(1, parseNumberSafe(fd.get("durasi_jam"), 1));
    const priceVal = Math.max(0, parseNumberSafe(fd.get("harga_paket"), 0));
    const isActiveVal = String(fd.get("status_aktif") ?? "1") === "1";
    if (storeUrl) {
      const tempForm = document.createElement("form");
      tempForm.method = "POST";
      tempForm.action = storeUrl;
      const fields = {
        _token: csrfToken,
        id_zona: zoneIdVal,
        nama_paket: nameVal,
        durasi_jam: hoursVal,
        harga_paket: priceVal,
        status_aktif: isActiveVal ? "1" : "0"
      };
      Object.entries(fields).forEach(([k, v]) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = k;
        input.value = String(v);
        tempForm.appendChild(input);
      });
      document.body.appendChild(tempForm);
      tempForm.submit();
      return;
    }
    const attrKey = rootEl?.dataset?.bills !== undefined ? "bills" : "packages";
    const currentList = parseJsonAttr(rootEl, attrKey, []);
    const arr = Array.isArray(currentList) ? [...currentList] : [];
    const nextId = arr.reduce((maxId, item, idx) => {
      const itemId = parseNumberSafe(pickFirstValue(item, ["id", "id_paket", "id_bill"], idx + 1), idx + 1);
      return Math.max(maxId, itemId);
    }, 0) + 1;
    arr.push({
      id: nextId,
      id_paket: nextId,
      nama_paket: nameVal,
      name: nameVal,
      id_zona: zoneIdVal,
      zoneId: zoneIdVal,
      durasi_jam: hoursVal,
      hours: hoursVal,
      harga_paket: priceVal,
      harga: priceVal,
      price: priceVal,
      status_aktif: isActiveVal,
      active: isActiveVal
    });
    if (rootEl) {
      rootEl.dataset[attrKey] = JSON.stringify(arr);
    }
    showFlashMessage(`Paket "${nameVal}" berhasil ditambahkan.`, "success");
    renderAdminBilling();
  });
};
window.editZone = function(zoneId) {
  const rootEl = document.getElementById("admin-billing-root");
  const { zones } = getResolvedBillingData();
  const z = zones.find(item => item.id === zoneId);
  if (!z) return;
  openModal("Edit Tarif " + z.name, `
    <div class="form-group"><label>Nama Zona</label><input name="name" class="form-control" value="${!isEmptyPlaceholder(z.name) ? z.name : ""}" required></div>
    <div class="form-group"><label>Tarif per Jam (Rp)</label><input name="rate" type="number" min="0" value="${z.ratePerHour ?? ""}" class="form-control" required></div>
  `, fd => {
    const newName = fd.get("name").trim() || EMPTY_DATA_TEXT;
    const r = Number(fd.get("rate"));
    const newRate = Number.isFinite(r) ? r : null;
    z.name = newName;
    z.ratePerHour = newRate;
    const rawZones = parseJsonAttr(rootEl, "zones", null);
    if (Array.isArray(rawZones) && rootEl) {
      const updated = rawZones.map((item, idx) => {
        const itemId = parseNumberSafe(pickFirstValue(item, ["id", "id_zona", "zona_id", "zone_id"], idx + 1), idx + 1);
        if (itemId !== zoneId) return item;
        return {
          ...item,
          name: newName,
          nama_zona: newName,
          ratePerHour: newRate,
          tarif_per_jam: newRate,
          harga_per_jam: newRate
        };
      });
      rootEl.dataset.zones = JSON.stringify(updated);
    }
    showFlashMessage(`Tarif zona "${newName}" berhasil diperbarui.`, "success");
    renderAdminBilling();
  });
};
window.togglePackage = function(pkgId) {
  const rootEl = document.getElementById("admin-billing-root");
  const { packages } = getResolvedBillingData();
  const pkg = packages.find(p => p.id === pkgId);
  if (pkg) {
    const nextActive = !pkg.active;
    pkg.active = nextActive;
    const attrKey = rootEl?.dataset?.bills !== undefined ? "bills" : "packages";
    const rawBills = parseJsonAttr(rootEl, attrKey, null);
    if (Array.isArray(rawBills) && rootEl) {
      const updated = rawBills.map((item, idx) => {
        const itemId = parseNumberSafe(pickFirstValue(item, ["id", "id_paket", "id_bill", "paket_id", "bill_id"], idx + 1), idx + 1);
        if (itemId !== pkgId) return item;
        return {
          ...item,
          active: nextActive,
          is_active: nextActive,
          status_aktif: nextActive ? 1 : 0
        };
      });
      rootEl.dataset[attrKey] = JSON.stringify(updated);
    }
    showFlashMessage(`Status paket "${pkg.name}" diperbarui menjadi ${nextActive ? "Aktif" : "Nonaktif"}.`, "success");
    renderAdminBilling();
  }
};
window.deletePackage = function(pkgId) {
  const rootEl = document.getElementById("admin-billing-root");
  const rawBills = parseJsonAttr(rootEl, "bills", null) ?? parseJsonAttr(rootEl, "packages", null);
  const matchedRaw = Array.isArray(rawBills)
    ? rawBills.find((p, idx) => {
        const id = parseNumberSafe(pickFirstValue(p, ["id", "id_paket", "id_bill", "paket_id", "bill_id"], idx + 1), idx + 1);
        return id === pkgId;
      })
    : null;
  const pkgName = extractTextFromCandidate(
    pickFirstValue(matchedRaw, ["name", "nama_paket", "nama_bill", "nama"], "paket ini")
  ) || "paket ini";
  if (!window.confirm(`Yakin ingin menghapus paket ${pkgName}?`)) return;
  if (Array.isArray(rawBills) && rootEl) {
    const filtered = rawBills.filter((p, idx) => {
      const id = parseNumberSafe(pickFirstValue(p, ["id", "id_paket", "id_bill", "paket_id", "bill_id"], idx + 1), idx + 1);
      return id !== pkgId;
    });
    const attrKey = rootEl.dataset.bills !== undefined ? "bills" : "packages";
    rootEl.dataset[attrKey] = JSON.stringify(filtered);
  }
  showFlashMessage("Paket billing berhasil dihapus.", "success");
  renderAdminBilling();
};
function renderAdminBilling() {
  const { zones, packages, eceran, transactions } = getResolvedBillingData();
  const zoneCardsEl = document.getElementById("admin-zone-cards");
  if (zoneCardsEl) {
    if (zones.length === 0) {
      zoneCardsEl.innerHTML = `<div class="card"><div class="muted">${EMPTY_DATA_TEXT}</div></div>`;
    } else {
      zoneCardsEl.innerHTML = zones.map(z => {
        const zName = !isEmptyPlaceholder(z.name) ? z.name : EMPTY_DATA_TEXT;
        const rateText = z.ratePerHour !== null && z.ratePerHour !== undefined
          ? `${formatRupiah(z.ratePerHour)} / jam`
          : EMPTY_DATA_TEXT;
        const cpuText = !isEmptyPlaceholder(z.cpu) ? z.cpu : EMPTY_DATA_TEXT;
        const gpuText = !isEmptyPlaceholder(z.gpu) ? z.gpu : EMPTY_DATA_TEXT;
        const specText = (cpuText === EMPTY_DATA_TEXT && gpuText === EMPTY_DATA_TEXT)
          ? EMPTY_DATA_TEXT
          : `${cpuText} • ${gpuText}`;
        return `
          <div class="card">
            <div class="row-between">
              <strong>${zName}</strong>
              <button class="btn btn-secondary btn-sm" type="button" onclick="editZone(${z.id})">Edit Tarif</button>
            </div>
            <div style="font-size:22px; font-weight:bold; color:#22d3ee; margin-top:10px;">${rateText}</div>
            <div class="muted mt-12">${specText}</div>
          </div>
        `;
      }).join("");
    }
  }
  const eceranBodyEl = document.getElementById("admin-eceran-body");
  if (eceranBodyEl) {
    if (!Array.isArray(eceran) || eceran.length === 0) {
      eceranBodyEl.innerHTML = `<tr><td colspan="5" class="muted">${EMPTY_DATA_TEXT}</td></tr>`;
    } else {
      eceranBodyEl.innerHTML = eceran.map(item => {
        const hasPrice = item.price !== null && item.price !== undefined && Number.isFinite(Number(item.price));
        const statusText = item.active === null || item.active === undefined ? EMPTY_DATA_TEXT : (item.active ? "Aktif" : "Nonaktif");
        return `
          <tr>
            <td>${!isEmptyPlaceholder(item.name) ? item.name : EMPTY_DATA_TEXT}</td>
            <td>${!isEmptyPlaceholder(item.zoneName) ? item.zoneName : EMPTY_DATA_TEXT}</td>
            <td>${!isEmptyPlaceholder(item.unit) ? item.unit : EMPTY_DATA_TEXT}</td>
            <td>${hasPrice ? formatRupiah(item.price) : EMPTY_DATA_TEXT}</td>
            <td>${statusText}</td>
          </tr>
        `;
      }).join("");
    }
  }
  const pkgBodyEl = document.getElementById("admin-package-body");
  if (pkgBodyEl) {
    if (packages.length === 0) {
      pkgBodyEl.innerHTML = `<tr><td colspan="6" class="muted">${EMPTY_DATA_TEXT}</td></tr>`;
    } else {
      pkgBodyEl.innerHTML = packages.map(p => {
        const matchedZone = p.zoneId !== null
          ? zones.find(item => Number(item.id) === Number(p.zoneId))
          : null;
        const zoneLabel = !isEmptyPlaceholder(matchedZone?.name)
          ? matchedZone.name
          : (!isEmptyPlaceholder(p.zoneName) ? p.zoneName : EMPTY_DATA_TEXT);
        const pkgName = !isEmptyPlaceholder(p.name) ? p.name : EMPTY_DATA_TEXT;
        const hoursText = p.hours !== null && p.hours !== undefined ? `${p.hours} Jam` : EMPTY_DATA_TEXT;
        const pkgPrice = resolvePackagePrice(p, matchedZone);
        const priceText = pkgPrice !== null ? formatRupiah(pkgPrice) : EMPTY_DATA_TEXT;
        const statusText = p.active === null || p.active === undefined ? EMPTY_DATA_TEXT : (p.active ? "Aktif" : "Nonaktif");
        const confirmLabel = pkgName !== EMPTY_DATA_TEXT ? pkgName : "paket ini";
        return `
          <tr>
            <td>${pkgName}</td>
            <td>${zoneLabel}</td>
            <td>${hoursText}</td>
            <td>${priceText}</td>
            <td>${statusText}</td>
            <td>
              <button class="btn btn-secondary btn-sm" type="button" onclick="togglePackage(${p.id})">Toggle</button>
              <button
                class="btn btn-danger btn-sm"
                type="button"
                data-confirm="Yakin ingin menghapus paket ${confirmLabel}?"
                confirm="Yakin ingin menghapus paket ${confirmLabel}?"
                onclick="deletePackage(${p.id})"
              >Hapus</button>
            </td>
          </tr>
        `;
      }).join("");
    }
  }
  const txBodyEl = document.getElementById("admin-tx-body");
  if (txBodyEl) {
    if (!Array.isArray(transactions) || transactions.length === 0) {
      txBodyEl.innerHTML = `<tr><td colspan="6" class="muted">${EMPTY_DATA_TEXT}</td></tr>`;
    } else {
      txBodyEl.innerHTML = transactions.map(t => {
        const hasAmount =
          t.amount !== null &&
          t.amount !== undefined &&
          t.amount !== "" &&
          Number.isFinite(Number(t.amount));
        return `
          <tr>
            <td>${!isEmptyPlaceholder(t.id) ? t.id : EMPTY_DATA_TEXT}</td>
            <td>${!isEmptyPlaceholder(t.member) ? t.member : EMPTY_DATA_TEXT}</td>
            <td>${!isEmptyPlaceholder(t.time) ? t.time : EMPTY_DATA_TEXT}</td>
            <td>${!isEmptyPlaceholder(t.label) ? t.label : EMPTY_DATA_TEXT}</td>
            <td>${!isEmptyPlaceholder(t.method) ? t.method : EMPTY_DATA_TEXT}</td>
            <td>${hasAmount ? formatRupiah(t.amount) : EMPTY_DATA_TEXT}</td>
          </tr>
        `;
      }).join("");
    }
  }
  ensureTableDeleteConfirms();
}