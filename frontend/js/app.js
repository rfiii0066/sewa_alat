const API_PROTOCOL =
  window.location.protocol === "https:" ? "https:" : "http:";

const API_HOST = window.location.hostname;

const API_ORIGIN = `${API_PROTOCOL}//${API_HOST}:3000`;

const API_ALAT = `${API_ORIGIN}/api/alat`;
const API_KATEGORI = `${API_ORIGIN}/api/kategori`;
const API_PEMINJAMAN = `${API_ORIGIN}/api/peminjaman`;

function Dash() {
  window.location.href = "index.html";
}

function kat() {
  window.location.href = "kategori.html";
}

function alat() {
  window.location.href = "alat.html";
}

function tambahalt() {
  window.location.href = "tambah_alat.html";
}

function peminjaman() {
  window.location.href = "peminjaman.html";
}

function tmbhpeminjaman() {
  window.location.href = "tambah_peminjaman.html";
}

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function ambilData(url) {
  const response = await fetch(url);
  let result;

  try {
    result = await response.json();
  } catch (_) {
    result = {};
  }

  if (!response.ok) {
    throw new Error(result.message || `Permintaan gagal (${response.status})`);
  }

  return result;
}

function tanggalUntukInput(value) {
  if (!value) return "";
  return String(value).slice(0, 10);
}

function tanggalHariIni() {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const hari = String(sekarang.getDate()).padStart(2, "0");
  return `${tahun}-${bulan}-${hari}`;
}

function tampilkanPesan(element, message, berhasil) {
  if (!element) return;
  element.textContent = message;
  element.className = berhasil
    ? "text-sm text-green-700 p-2"
    : "text-sm text-red-700 p-2";
}

async function loadAlat() {
  const tabel = document.getElementById("tabelalat");
  if (!tabel) return;

  try {
    const data = await ambilData(API_ALAT);
    const listAlat = Array.isArray(data) ? data : [];

    if (listAlat.length === 0) {
      tabel.innerHTML =
        '<tr><td colspan="7" class="p-6 text-center text-slate-500">Belum ada alat.</td></tr>';
      return;
    }

    tabel.innerHTML = listAlat
      .map(
        (item) => `
            <tr class="hover:bg-slate-50">
                <td class="p-3">${esc(item.id_alat)}</td>
                <td class="p-3">${esc(item.id_kategori)}</td>
                <td class="p-3 font-semibold text-slate-900">${esc(item.nama_alat)}</td>
                <td class="p-3">${esc(item.kondisi)}</td>
                <td class="p-3">${esc(item.stok)}</td>
                <td class="p-3">${esc(item.lokasi)}</td>
                <td class="p-3 whitespace-nowrap">
                    <button type="button" data-action="edit-alat" data-id="${esc(item.id_alat)}" class="action-btn action-edit">Edit</button>
                    <button type="button" data-action="hapus-alat" data-id="${esc(item.id_alat)}" class="action-btn action-delete">Hapus</button>
                </td>
            </tr>
        `,
      )
      .join("");
  } catch (error) {
    console.error("Gagal memuat alat:", error);
    tabel.innerHTML =
      '<tr><td colspan="7" class="p-6 text-center text-red-600">Gagal memuat data alat. Periksa koneksi backend.</td></tr>';
  }
}

async function loadkategori() {
  const tabel = document.getElementById("tabelkategori");
  if (!tabel) return;

  try {
    const data = await ambilData(API_KATEGORI);
    const daftar = Array.isArray(data) ? data : [];

    if (daftar.length === 0) {
      tabel.innerHTML =
        '<tr><td colspan="3" class="p-6 text-center text-slate-500">Belum ada kategori.</td></tr>';
      return;
    }

    tabel.innerHTML = daftar
      .map(
        (item) => `
            <tr class="hover:bg-slate-50">
                <td class="p-3">${esc(item.id_kategori)}</td>
                <td class="p-3 font-semibold text-slate-900">${esc(item.nama_kategori)}</td>
                <td class="p-3">${esc(item.deskripsi)}</td>
            </tr>
        `,
      )
      .join("");
  } catch (error) {
    console.error("Gagal memuat kategori:", error);
    tabel.innerHTML =
      '<tr><td colspan="3" class="p-6 text-center text-red-600">Gagal memuat kategori. Periksa koneksi backend.</td></tr>';
  }
}

async function loadpeminjaman() {
  const tabel = document.getElementById("tabelpeminjaman");
  if (!tabel) return;

  try {
    const data = await ambilData(API_PEMINJAMAN);
    const daftar = Array.isArray(data) ? data : [];

    if (daftar.length === 0) {
      tabel.innerHTML =
        '<tr><td colspan="9" class="p-6 text-center text-slate-500">Belum ada peminjaman.</td></tr>';
      return;
    }

    tabel.innerHTML = daftar
      .map(
        (item) => `
            <tr class="hover:bg-slate-50">
                <td class="p-3">${esc(item.id_peminjaman)}</td>
                <td class="p-3">${esc(item.id_alat)}</td>
                <td class="p-3 font-semibold text-slate-900">${esc(item.nama_peminjam)}</td>
                <td class="p-3">${esc(item.kelas)}</td>
                <td class="p-3">${esc(tanggalUntukInput(item.tanggal_pinjam))}</td>
                <td class="p-3">${esc(tanggalUntukInput(item.tanggal_kembali) || "-")}</td>
                <td class="p-3">${esc(item.jumlah)}</td>
                <td class="p-3">${esc(item.status)}</td>
                <td class="p-3 whitespace-nowrap">
                    <button type="button" data-action="edit-peminjaman" data-id="${esc(item.id_peminjaman)}" class="action-btn action-edit">Edit</button>
                </td>
            </tr>
        `,
      )
      .join("");
  } catch (error) {
    console.error("Gagal memuat peminjaman:", error);
    tabel.innerHTML =
      '<tr><td colspan="9" class="p-6 text-center text-red-600">Gagal memuat peminjaman. Periksa koneksi backend.</td></tr>';
  }
}

if (document.getElementById("tabelalat")) loadAlat();
if (document.getElementById("tabelkategori")) loadkategori();
if (document.getElementById("tabelpeminjaman")) loadpeminjaman();

document
  .getElementById("tabelalat")
  ?.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = button.dataset.id;

    if (button.dataset.action === "edit-alat") {
      window.location.href = `tambah_alat.html?id=${encodeURIComponent(id)}`;
      return;
    }

    if (button.dataset.action === "hapus-alat") {
      if (!window.confirm("Yakin ingin menghapus alat ini?")) return;

      button.disabled = true;

      try {
        const response = await fetch(`${API_ALAT}/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok)
          throw new Error(result.message || "Gagal menghapus alat.");

        alert(result.message || "Alat berhasil dihapus.");
        loadAlat();
      } catch (error) {
        alert(error.message || "Tidak dapat menghapus alat.");
        button.disabled = false;
      }
    }
  });

document
  .getElementById("tabelpeminjaman")
  ?.addEventListener("click", (event) => {
    const button = event.target.closest(
      'button[data-action="edit-peminjaman"]',
    );

    if (!button) return;

    window.location.href = `tambah_peminjaman.html?id=${encodeURIComponent(button.dataset.id)}`;
  });

const formAlat = document.getElementById("form-alat");

if (formAlat) {
  const messageArea = document.getElementById("pesan-alat");
  const params = new URLSearchParams(window.location.search);
  const editId = params.get("id");
  const title = document.getElementById("modalTitle");
  const submitButton = formAlat.querySelector('button[type="submit"]');

  if (editId) {
    if (title) title.textContent = "Edit alat";
    if (submitButton) submitButton.textContent = "Simpan perubahan";

    ambilData(`${API_ALAT}/${encodeURIComponent(editId)}`)
      .then((item) => {
        document.getElementById("nama").value = item.nama_alat || "";
        document.getElementById("kondisi").value = item.kondisi || "";
        document.getElementById("stok").value = item.stok ?? "";
        document.getElementById("lokasi").value = item.lokasi || "";
        document.getElementById("idKategori").value = String(
          item.id_kategori || "",
        );
      })
      .catch((error) => {
        tampilkanPesan(
          messageArea,
          error.message || "Gagal mengambil data alat.",
          false,
        );
      });
  }

  let sedangMenyimpanAlat = false;

  formAlat.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (sedangMenyimpanAlat) return;

    const stokInput = document.getElementById("stok").value.trim();

    const alatData = {
      nama_alat: document.getElementById("nama").value.trim(),
      kondisi: document.getElementById("kondisi").value.trim(),
      stok: stokInput === "" ? NaN : Number(stokInput),
      lokasi: document.getElementById("lokasi").value.trim(),
      id_kategori: Number(document.getElementById("idKategori").value),
    };

    if (
      !alatData.id_kategori ||
      !alatData.nama_alat ||
      !alatData.kondisi ||
      !alatData.lokasi
    ) {
      tampilkanPesan(
        messageArea,
        "Lengkapi semua data alat terlebih dahulu.",
        false,
      );
      return;
    }

    if (!Number.isInteger(alatData.stok) || alatData.stok < 0) {
      tampilkanPesan(
        messageArea,
        "Stok harus berupa angka 0 atau lebih.",
        false,
      );
      return;
    }

    sedangMenyimpanAlat = true;
    if (submitButton) submitButton.disabled = true;

    try {
      const response = await fetch(
        editId ? `${API_ALAT}/${encodeURIComponent(editId)}` : API_ALAT,
        {
          method: editId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(alatData),
        },
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok)
        throw new Error(result.message || "Gagal menyimpan alat.");

      tampilkanPesan(
        messageArea,
        result.message ||
          (editId ? "Alat berhasil diperbarui." : "Alat berhasil ditambahkan."),
        true,
      );

      if (!editId) {
        formAlat.reset();
      } else {
        window.setTimeout(() => {
          window.location.href = "alat.html";
        }, 700);
      }
    } catch (error) {
      tampilkanPesan(
        messageArea,
        error.message || "Koneksi gagal. Periksa backend.",
        false,
      );
    } finally {
      sedangMenyimpanAlat = false;
      if (submitButton) submitButton.disabled = false;
    }
  });
}

const formPeminjaman = document.getElementById("form-peminjaman");

if (formPeminjaman) {
  const messageArea = document.getElementById("pesan-peminjaman");
  const params = new URLSearchParams(window.location.search);
  const editId = params.get("id");
  const title = document.getElementById("modalTitle");
  const submitButton = formPeminjaman.querySelector('button[type="submit"]');
  const statusInput = document.getElementById("status");
  const tanggalKembaliInput = document.getElementById("tanggal-kembali");

  statusInput?.addEventListener("change", () => {
    if (statusInput.value === "Dikembalikan") {
      tanggalKembaliInput.value = tanggalHariIni();
    } else if (statusInput.value === "Dipinjam") {
      tanggalKembaliInput.value = "";
    }
  });

  if (editId) {
    if (title) title.textContent = "Edit peminjaman";
    if (submitButton) submitButton.textContent = "Simpan perubahan";

    ambilData(`${API_PEMINJAMAN}/${encodeURIComponent(editId)}`)
      .then((item) => {
        document.getElementById("nama_peminjam").value =
          item.nama_peminjam || "";
        document.getElementById("kelas").value = item.kelas || "";
        document.getElementById("tanggal-pinjam").value = tanggalUntukInput(
          item.tanggal_pinjam,
        );
        document.getElementById("status").value = item.status || "";
        document.getElementById("tanggal-kembali").value = tanggalUntukInput(
          item.tanggal_kembali,
        );
        document.getElementById("jumlah").value = item.jumlah ?? "";
        document.getElementById("idalat").value = item.id_alat ?? "";
      })
      .catch((error) => {
        tampilkanPesan(
          messageArea,
          error.message || "Gagal mengambil data peminjaman.",
          false,
        );
      });
  }

  let sedangMenyimpanPeminjaman = false;

  formPeminjaman.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (sedangMenyimpanPeminjaman) return;

    const status = statusInput.value;
    const inputTanggalKembali = tanggalKembaliInput.value;
    const tanggalPinjam = document.getElementById("tanggal-pinjam").value;

    const peminjamanData = {
      nama_peminjam: document.getElementById("nama_peminjam").value.trim(),
      kelas: document.getElementById("kelas").value.trim(),
      tanggal_pinjam: tanggalPinjam,
      tanggal_kembali:
        status === "Dikembalikan"
          ? tanggalHariIni()
          : status === "Terlambat"
            ? inputTanggalKembali || null
            : null,
      jumlah: Number(document.getElementById("jumlah").value),
      status,
      id_alat: Number(document.getElementById("idalat").value),
    };

    if (
      !peminjamanData.nama_peminjam ||
      !peminjamanData.kelas ||
      !peminjamanData.id_alat ||
      !peminjamanData.status ||
      !peminjamanData.tanggal_pinjam
    ) {
      tampilkanPesan(
        messageArea,
        "Lengkapi semua data peminjaman terlebih dahulu.",
        false,
      );
      return;
    }

    if (
      peminjamanData.tanggal_kembali &&
      peminjamanData.tanggal_kembali < peminjamanData.tanggal_pinjam
    ) {
      tampilkanPesan(
        messageArea,
        "Tanggal kembali tidak boleh sebelum tanggal pinjam.",
        false,
      );
      return;
    }

    if (
      peminjamanData.status === "Dipinjam" &&
      peminjamanData.tanggal_kembali
    ) {
      tampilkanPesan(
        messageArea,
        "Tanggal kembali harus kosong jika status Dipinjam.",
        false,
      );
      return;
    }

    if (
      !Number.isInteger(peminjamanData.jumlah) ||
      peminjamanData.jumlah <= 0
    ) {
      tampilkanPesan(
        messageArea,
        "Jumlah harus berupa bilangan bulat lebih dari 0.",
        false,
      );
      return;
    }

    sedangMenyimpanPeminjaman = true;
    if (submitButton) submitButton.disabled = true;

    try {
      const response = await fetch(
        editId
          ? `${API_PEMINJAMAN}/${encodeURIComponent(editId)}`
          : API_PEMINJAMAN,
        {
          method: editId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(peminjamanData),
        },
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok)
        throw new Error(result.message || "Gagal menyimpan peminjaman.");

      tampilkanPesan(
        messageArea,
        result.message ||
          (editId
            ? "Peminjaman berhasil diperbarui."
            : "Peminjaman berhasil ditambahkan."),
        true,
      );

      if (!editId) {
        formPeminjaman.reset();
      } else {
        window.setTimeout(() => {
          window.location.href = "peminjaman.html";
        }, 700);
      }
    } catch (error) {
      tampilkanPesan(
        messageArea,
        error.message || "Koneksi gagal. Periksa backend.",
        false,
      );
    } finally {
      sedangMenyimpanPeminjaman = false;
      if (submitButton) submitButton.disabled = false;
    }
  });
}