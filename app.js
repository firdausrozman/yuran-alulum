const GOOGLE_SHEET_WEB_APP_URL =
  (typeof window !== "undefined" && window.GOOGLE_SHEET_WEB_APP_URL) ||
  "https://script.google.com/macros/s/AKfycbw1niOKlzSZlLQjgqweoMDkWYizO5Gws72S4W7LsaA3VDeriS30OT9TACpVZIMjLE2G/exec";

const PRICES = {
  pendaftaran: 30,
  setahun: 143,
  enamBulan: 78,
  januari: 13,
  november: 13,
  failMurid: 6,
  bukuPrestasi: 7,
  bukuPeraturan: 3,
  peperiksaanKoko: 35,
  yuranSrai: 10,
  notaUpkk: 100,
  latihTubiSrai: 40,
  bukuTulis: 6.4,
  tandaNamaSet: 5,
  lencanaUnit: 1,
};

const YEARLY_PRICES = {
  1: { bukuTeks: 39.9, aktiviti: 52.5, lughatiAmali: 5.2 },
  2: { bukuTeks: 40.0, aktiviti: 44.5, lughatiAmali: 7.0 },
  3: { bukuTeks: 45.2, aktiviti: 44.5, lughatiAmali: 7.0 },
  4: { bukuTeks: 45.5, aktiviti: 44.5, lughatiAmali: 7.0 },
  5: { bukuTeks: 54.2, aktiviti: 44.5, lughatiAmali: 7.0 },
  6: { bukuTeks: 61.3, aktiviti: 44.5, lughatiAmali: 7.0 },
};

const state = {
  optBukuTeks: false,
  optLughatiAmali: false,
  useTandaNama: false,
  tandaNamaQty: 1,
  useLencana: false,
  lencanaQty: 1,
  receiptName: "",
  receiptBase64: "",
  receiptMimeType: "",
};

const el = {
  form: document.getElementById("paymentForm"),
  studentName: document.getElementById("studentName"),
  studentCategory: document.getElementById("studentCategory"),
  className: document.getElementById("className"),
  guardianName: document.getElementById("guardianName"),
  itemsContainer: document.getElementById("items"),
  payerName: document.getElementById("payerName"),
  paymentDate: document.getElementById("paymentDate"),
  receipt: document.getElementById("receipt"),
  fileInfo: document.getElementById("fileInfo"),
  accountNumber: document.getElementById("accountNumber"),
  copyAccount: document.getElementById("copyAccount"),
  total: document.getElementById("total"),
  submitBtn: document.getElementById("submitBtn"),
  formMessage: document.getElementById("formMessage"),
  year: document.getElementById("year"),
};

function getSelectedPlan() {
  const checked = document.querySelector('input[name="plan"]:checked');
  return checked ? checked.value : "setahun";
}

function getYearLevel(className) {
  const num = Number((className || "").trim().charAt(0));
  return num >= 1 && num <= 6 ? num : 1;
}

function setFormMessage(message, isError = false) {
  if (!el.formMessage) return;
  el.formMessage.textContent = message;
  el.formMessage.classList.toggle("error", Boolean(isError));
}

function getFeeRules() {
  const categoryVal = el.studentCategory ? el.studentCategory.value : "Sedia ada";
  const isNewStudent = categoryVal === "Baharu" || categoryVal === "Murid Baru";
  const classVal = el.className ? el.className.value : "";
  const yearLevel = getYearLevel(classVal || "1A");
  const yearPrices = YEARLY_PRICES[yearLevel];
  const plan = getSelectedPlan();

  const isSetahun = plan === "setahun";
  const isEnamBulan = plan === "enamBulan";

  const includeJanuari = !isSetahun;
  const includeNovember = !isSetahun;

  const eligibleLughatiAmali = yearLevel === 1;
  const eligibleNotaUpkk = classVal === "5A" || classVal === "5B";
  const eligibleSrai = classVal === "6A" || classVal === "6B";

  const breakdown = [];

  if (isNewStudent) {
    breakdown.push({ label: "Pendaftaran (Wajib Murid Baru)", amount: PRICES.pendaftaran });
  }

  if (isSetahun) {
    breakdown.push({ label: "Setahun", amount: PRICES.setahun });
  } else if (isEnamBulan) {
    breakdown.push({ label: "6 Bulan", amount: PRICES.enamBulan });
  }

  if (includeJanuari) {
    breakdown.push({ label: "Januari (Wajib)", amount: PRICES.januari });
  }
  if (includeNovember) {
    breakdown.push({ label: "November (Wajib)", amount: PRICES.november });
  }

  if (isNewStudent) {
    breakdown.push({ label: "Fail Murid (Wajib Murid Baru)", amount: PRICES.failMurid });
    breakdown.push({ label: "Buku Prestasi (Wajib Murid Baru)", amount: PRICES.bukuPrestasi });
    breakdown.push({ label: "Buku Peraturan (Wajib Murid Baru)", amount: PRICES.bukuPeraturan });
  }

  breakdown.push({ label: "Peperiksaan dan Kokurikulum (Wajib)", amount: PRICES.peperiksaanKoko });

  if (eligibleSrai) {
    breakdown.push({ label: "Yuran SRAI (Wajib Kelas 6A/6B)", amount: PRICES.yuranSrai });
  }

  if (state.optBukuTeks) {
    breakdown.push({ label: `Buku Teks (Tahun ${yearLevel})`, amount: yearPrices.bukuTeks });
  }

  breakdown.push({ label: `Aktiviti (Wajib - Tahun ${yearLevel})`, amount: yearPrices.aktiviti });

  if (eligibleNotaUpkk) {
    breakdown.push({ label: "Nota UPKK (Wajib Kelas 5A/5B)", amount: PRICES.notaUpkk });
  }

  if (eligibleSrai) {
    breakdown.push({ label: "Latih Tubi SRAI (Wajib Kelas 6A/6B)", amount: PRICES.latihTubiSrai });
  }

  if (eligibleLughatiAmali) {
    breakdown.push({
      label: "Lughati dan Amali Solat (Wajib - Tahun 1)",
      amount: yearPrices.lughatiAmali,
    });
  } else if (state.optLughatiAmali) {
    breakdown.push({
      label: `Lughati dan Amali Solat (Pilihan - Tahun ${yearLevel})`,
      amount: yearPrices.lughatiAmali,
    });
  }

  breakdown.push({ label: "Buku Tulis (Wajib)", amount: PRICES.bukuTulis });

  if (state.useTandaNama && state.tandaNamaQty > 0) {
    breakdown.push({
      label: `Tanda Nama (${state.tandaNamaQty} set / ${state.tandaNamaQty * 2} keping)`,
      amount: state.tandaNamaQty * PRICES.tandaNamaSet,
    });
  }

  if (state.useLencana && state.lencanaQty > 0) {
    breakdown.push({
      label: `Lencana (${state.lencanaQty} unit)`,
      amount: state.lencanaQty * PRICES.lencanaUnit,
    });
  }

  const total = breakdown.reduce((sum, item) => sum + item.amount, 0);

  return {
    isNewStudent,
    classVal,
    yearLevel,
    yearPrices,
    plan,
    includeJanuari,
    includeNovember,
    eligibleLughatiAmali,
    eligibleNotaUpkk,
    eligibleSrai,
    breakdown,
    total,
  };
}

function renderItems() {
  if (!el.itemsContainer) return;
  const rules = getFeeRules();

  const wajibRows = [
    ...(rules.isNewStudent
      ? [
          `<div class="item"><label><input type="checkbox" checked disabled> Fail Murid (Murid Baharu)</label><small>RM${PRICES.failMurid.toFixed(2)}</small></div>`,
          `<div class="item"><label><input type="checkbox" checked disabled> Buku Prestasi (Murid Baharu)</label><small>RM${PRICES.bukuPrestasi.toFixed(2)}</small></div>`,
          `<div class="item"><label><input type="checkbox" checked disabled> Buku Peraturan (Murid Baharu)</label><small>RM${PRICES.bukuPeraturan.toFixed(2)}</small></div>`,
        ]
      : []),
    `<div class="item"><label><input type="checkbox" checked disabled> Peperiksaan & Kokurikulum</label><small>RM${PRICES.peperiksaanKoko.toFixed(2)}</small></div>`,
    `<div class="item"><label><input type="checkbox" checked disabled> Aktiviti (Tahun ${rules.yearLevel})</label><small>RM${rules.yearPrices.aktiviti.toFixed(2)}</small></div>`,
    ...(rules.eligibleLughatiAmali
      ? [
          `<div class="item"><label><input type="checkbox" checked disabled> Lughati & Amali Solat (Tahun 1)</label><small>RM${rules.yearPrices.lughatiAmali.toFixed(2)}</small></div>`,
        ]
      : []),
    `<div class="item"><label><input type="checkbox" checked disabled> Buku Tulis</label><small>RM${PRICES.bukuTulis.toFixed(2)}</small></div>`,
    ...(rules.eligibleNotaUpkk
      ? [`<div class="item"><label><input type="checkbox" checked disabled> Nota UPKK (Kelas 5A/5B)</label><small>RM${PRICES.notaUpkk.toFixed(2)}</small></div>`]
      : []),
    ...(rules.eligibleSrai
      ? [
          `<div class="item"><label><input type="checkbox" checked disabled> Yuran SRAI (Kelas 6A/6B)</label><small>RM${PRICES.yuranSrai.toFixed(2)}</small></div>`,
          `<div class="item"><label><input type="checkbox" checked disabled> Latih Tubi SRAI (Kelas 6A/6B)</label><small>RM${PRICES.latihTubiSrai.toFixed(2)}</small></div>`,
        ]
      : []),
    `<div class="item"><label><input type="checkbox" id="optBukuTeks" ${state.optBukuTeks ? "checked" : ""}> Buku Teks (Pilihan · Tahun ${rules.yearLevel})</label><small>RM${rules.yearPrices.bukuTeks.toFixed(2)}</small></div>`,
    ...(!rules.eligibleLughatiAmali
      ? [
          `<div class="item"><label><input type="checkbox" id="optLughatiAmali" ${state.optLughatiAmali ? "checked" : ""}> Lughati & Amali Solat (Pilihan · Tahun ${rules.yearLevel})</label><small>RM${rules.yearPrices.lughatiAmali.toFixed(2)}</small></div>`,
        ]
      : []),
  ].join("");

  const tandaNamaTotal = state.useTandaNama ? state.tandaNamaQty * PRICES.tandaNamaSet : 0;
  const lencanaTotal = state.useLencana ? state.lencanaQty * PRICES.lencanaUnit : 0;

  el.itemsContainer.innerHTML = `
    <div class="choice-card">
      <div class="choice-title">
        <div>
          <b>Item yuran & buku (Tahun ${rules.yearLevel})</b>
          <small>${rules.classVal ? `Kelas dipilih: ${rules.classVal}` : "Pilih kelas untuk tahun automatik"}</small>
        </div>
      </div>
      <div class="grid">${wajibRows}</div>
    </div>

    <div class="choice-card">
      <div class="choice-title">
        <div>
          <b>Tanda nama & lencana</b>
          <small>Tanda nama: RM5.00/set (2 keping) · Lencana: RM1.00/unit</small>
        </div>
      </div>
      <div class="grid">
        <div class="item">
          <label><input type="checkbox" id="useTandaNama" ${state.useTandaNama ? "checked" : ""}> Tanda Nama (${state.tandaNamaQty * 2} keping)</label>
          <input type="number" id="tandaNamaQtyInput" min="1" value="${state.tandaNamaQty}" ${!state.useTandaNama ? "disabled" : ""}>
          <small>RM${tandaNamaTotal.toFixed(2)}</small>
        </div>
        <div class="item">
          <label><input type="checkbox" id="useLencana" ${state.useLencana ? "checked" : ""}> Lencana</label>
          <input type="number" id="lencanaQtyInput" min="1" value="${state.lencanaQty}" ${!state.useLencana ? "disabled" : ""}>
          <small>RM${lencanaTotal.toFixed(2)}</small>
        </div>
      </div>
    </div>
  `;

  document.getElementById("optBukuTeks")?.addEventListener("change", (e) => {
    state.optBukuTeks = e.target.checked;
    updateTotal();
  });

  document.getElementById("optLughatiAmali")?.addEventListener("change", (e) => {
    state.optLughatiAmali = e.target.checked;
    updateTotal();
  });

  document.getElementById("useTandaNama")?.addEventListener("change", (e) => {
    state.useTandaNama = e.target.checked;
    renderItems();
    updateTotal();
  });

  document.getElementById("tandaNamaQtyInput")?.addEventListener("input", (e) => {
    const val = Math.max(1, Number(e.target.value) || 1);
    state.tandaNamaQty = val;
    renderItems();
    updateTotal();
  });

  document.getElementById("useLencana")?.addEventListener("change", (e) => {
    state.useLencana = e.target.checked;
    renderItems();
    updateTotal();
  });

  document.getElementById("lencanaQtyInput")?.addEventListener("input", (e) => {
    const val = Math.max(1, Number(e.target.value) || 1);
    state.lencanaQty = val;
    renderItems();
    updateTotal();
  });
}

function updateTotal() {
  const rules = getFeeRules();
  if (el.total) {
    el.total.textContent = `RM${rules.total.toFixed(2)}`;
  }
}

function compressImageToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1000;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Gagal memproses gambar resit."));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        let quality = 0.78;
        let dataUrl = canvas.toDataURL("image/jpeg", quality);
        let base64 = dataUrl.split(",")[1] || "";

        while (base64.length * 0.75 > 900 * 1024 && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL("image/jpeg", quality);
          base64 = dataUrl.split(",")[1] || "";
        }

        resolve({
          base64,
          mimeType: "image/jpeg",
          approxKb: Math.round((base64.length * 0.75) / 1024),
        });
      };
      img.onerror = () => reject(new Error("Fail gambar tidak sah."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Gagal membaca fail resit."));
    reader.readAsDataURL(file);
  });
}

function initEvents() {
  if (el.year) {
    el.year.textContent = String(new Date().getFullYear());
  }

  if (el.paymentDate && !el.paymentDate.value) {
    el.paymentDate.value = new Date().toISOString().split("T")[0];
  }

  el.studentCategory?.addEventListener("change", () => {
    renderItems();
    updateTotal();
  });

  el.className?.addEventListener("change", () => {
    renderItems();
    updateTotal();
  });

  document.querySelectorAll('input[name="plan"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      updateTotal();
    });
  });

  el.copyAccount?.addEventListener("click", async () => {
    const accNo = el.accountNumber ? el.accountNumber.textContent.trim() : "558012345678";
    try {
      await navigator.clipboard.writeText(accNo);
      const originalText = el.copyAccount.textContent;
      el.copyAccount.textContent = "Nombor akaun disalin";
      setTimeout(() => {
        el.copyAccount.textContent = originalText;
      }, 2000);
    } catch {
      setFormMessage("Gagal menyalin nombor akaun secara automatik.", true);
    }
  });

  el.receipt?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    setFormMessage("", false);

    if (!file) {
      state.receiptName = "";
      state.receiptBase64 = "";
      state.receiptMimeType = "";
      if (el.fileInfo) el.fileInfo.textContent = "Belum pilih fail";
      return;
    }

    try {
      const compressed = await compressImageToBase64(file);
      state.receiptName = file.name;
      state.receiptBase64 = compressed.base64;
      state.receiptMimeType = compressed.mimeType;

      if (el.fileInfo) {
        el.fileInfo.textContent = `${file.name} (~${compressed.approxKb}KB selepas dimampatkan)`;
      }
    } catch (err) {
      state.receiptName = "";
      state.receiptBase64 = "";
      state.receiptMimeType = "";
      if (el.fileInfo) el.fileInfo.textContent = "Gagal memproses fail";
      setFormMessage(err.message || "Gagal memproses gambar resit.", true);
    }
  });

  el.form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    setFormMessage("", false);

    const studentName = el.studentName?.value.trim() || "";
    const guardianName = el.guardianName?.value.trim() || "";
    const payerName = el.payerName?.value.trim() || "";
    const paymentDate = el.paymentDate?.value || "";
    const rules = getFeeRules();

    if (!studentName || !guardianName || !rules.classVal || !payerName || !paymentDate) {
      setFormMessage("Sila lengkapkan semua maklumat wajib sebelum menghantar.", true);
      return;
    }

    if (!state.receiptBase64) {
      setFormMessage("Sila muat naik gambar resit pembayaran terlebih dahulu.", true);
      return;
    }

    if (!GOOGLE_SHEET_WEB_APP_URL || GOOGLE_SHEET_WEB_APP_URL.startsWith("MASUKKAN_")) {
      setFormMessage("URL Web App Google Sheets belum ditetapkan.", true);
      return;
    }

    if (el.submitBtn) el.submitBtn.disabled = true;

    try {
      await fetch(GOOGLE_SHEET_WEB_APP_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "submit",
          studentName,
          studentCategory: el.studentCategory?.value || "",
          className: rules.classVal,
          guardianName,
          payerName,
          paymentDate,
          plan: rules.plan,
          items: rules.breakdown.map((item) => ({
            label: item.label,
            amount: Number(item.amount.toFixed(2)),
          })),
          total: Number(rules.total.toFixed(2)),
          receiptName: state.receiptName,
          receiptBase64: state.receiptBase64,
          receiptMimeType: state.receiptMimeType,
        }),
      });

      setFormMessage(
        `Permohonan bayaran untuk ${studentName} (Kelas ${rules.classVal}) berjaya dihantar.`,
        false
      );
      el.form.reset();
      state.optBukuTeks = false;
      state.optLughatiAmali = false;
      state.useTandaNama = false;
      state.tandaNamaQty = 1;
      state.useLencana = false;
      state.lencanaQty = 1;
      state.receiptName = "";
      state.receiptBase64 = "";
      state.receiptMimeType = "";
      if (el.fileInfo) el.fileInfo.textContent = "Belum pilih fail";
      if (el.paymentDate) el.paymentDate.value = new Date().toISOString().split("T")[0];
      renderItems();
      updateTotal();
    } catch {
      setFormMessage("Gagal menghantar data. Sila semak sambungan internet anda.", true);
    } finally {
      if (el.submitBtn) el.submitBtn.disabled = false;
    }
  });
}

renderItems();
updateTotal();
initEvents();
