const cors = require("cors");
const express = require("express");
const app = express();
const pool = require("./db");

app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT) || 3000;

function validId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0;
}

function validText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function tanggalHariIni() {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const hari = String(sekarang.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${hari}`;
}

function validAlat(data) {
  return (
    validId(data.id_kategori) &&
    validText(data.nama_alat) &&
    validText(data.kondisi) &&
    data.stok !== null &&
    data.stok !== undefined &&
    String(data.stok).trim() !== "" &&
    Number.isInteger(Number(data.stok)) &&
    Number(data.stok) >= 0 &&
    validText(data.lokasi)
  );
}

function validPeminjaman(data) {
  const jumlah = Number(data.jumlah);

  const statusValid = ["Dipinjam", "Dikembalikan", "Terlambat"].includes(
    data.status,
  );

  let tanggalKembaliValid = false;

  if (data.status === "Dipinjam") {
    tanggalKembaliValid = data.tanggal_kembali === null;
  } else if (data.status === "Terlambat") {
    tanggalKembaliValid =
      data.tanggal_kembali === null ||
      (validDate(data.tanggal_kembali) &&
        data.tanggal_kembali >= data.tanggal_pinjam);
  } else if (data.status === "Dikembalikan") {
    tanggalKembaliValid =
      validDate(data.tanggal_kembali) &&
      data.tanggal_kembali >= data.tanggal_pinjam;
  }

  return (
    validId(data.id_alat) &&
    validText(data.nama_peminjam) &&
    validText(data.kelas) &&
    validDate(data.tanggal_pinjam) &&
    statusValid &&
    tanggalKembaliValid &&
    Number.isInteger(jumlah) &&
    jumlah > 0 &&
    data.jumlah !== ""
  );
}

function stokDipakai(status) {
  return status === "Dipinjam" || status === "Terlambat";
}

app.get("/api/alat", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM alat ORDER BY id_alat");
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gagal mengambil seluruh alat:", error.message);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat mengambil data alat" });
  }
});

app.get("/api/alat/:id", async (req, res) => {
  if (!validId(req.params.id)) {
    return res
      .status(400)
      .json({ message: "ID alat harus berupa bilangan bulat positif" });
  }

  try {
    const result = await pool.query("SELECT * FROM alat WHERE id_alat = $1", [
      Number(req.params.id),
    ]);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Alat tidak ditemukan" });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Gagal mengambil alat:", error.message);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat mengambil data alat" });
  }
});

app.post("/api/alat", async (req, res) => {
  const data = req.body || {};

  if (!validAlat(data)) {
    return res.status(400).json({
      message:
        "Data alat tidak valid. Periksa kategori, nama, kondisi, stok, dan lokasi.",
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO alat (id_kategori, nama_alat, kondisi, stok, lokasi)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [
        Number(data.id_kategori),
        data.nama_alat.trim(),
        data.kondisi.trim(),
        Number(data.stok),
        data.lokasi.trim(),
      ],
    );

    return res
      .status(201)
      .json({ message: "Alat berhasil ditambahkan", data: result.rows[0] });
  } catch (error) {
    console.error("Gagal menambahkan alat:", error.message);

    if (["23514", "23503", "23502", "22P02"].includes(error.code)) {
      return res
        .status(400)
        .json({ message: "Data alat tidak sesuai dengan aturan database" });
    }

    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat menambahkan alat" });
  }
});

app.put("/api/alat/:id", async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ message: "ID alat tidak valid" });
  }

  const data = req.body || {};

  if (!validAlat(data)) {
    return res
      .status(400)
      .json({ message: "Data alat tidak valid. Periksa kembali semua isian." });
  }

  try {
    const result = await pool.query(
      `UPDATE alat SET id_kategori = $1, nama_alat = $2, kondisi = $3,
       stok = $4, lokasi = $5 WHERE id_alat = $6 RETURNING *`,
      [
        Number(data.id_kategori),
        data.nama_alat.trim(),
        data.kondisi.trim(),
        Number(data.stok),
        data.lokasi.trim(),
        Number(req.params.id),
      ],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Alat tidak ditemukan" });
    }

    return res
      .status(200)
      .json({ message: "Alat berhasil diperbarui", data: result.rows[0] });
  } catch (error) {
    console.error("Gagal memperbarui alat:", error.message);

    if (["23514", "23503", "23502", "22P02"].includes(error.code)) {
      return res
        .status(400)
        .json({ message: "Data alat tidak sesuai dengan aturan database" });
    }

    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat memperbarui alat" });
  }
});

app.delete("/api/alat/:id", async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ message: "ID alat tidak valid" });
  }

  try {
    const result = await pool.query("DELETE FROM alat WHERE id_alat = $1", [
      Number(req.params.id),
    ]);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Alat tidak ditemukan" });
    }

    return res.status(200).json({ message: "Berhasil menghapus data alat" });
  } catch (error) {
    console.error("Gagal menghapus alat:", error.message);

    if (error.code === "23503") {
      return res.status(409).json({
        message:
          "Alat tidak dapat dihapus karena masih digunakan pada data peminjaman",
      });
    }

    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat menghapus data alat" });
  }
});

app.get("/api/kategori", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM kategori_alat ORDER BY id_kategori",
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gagal mengambil seluruh kategori:", error.message);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat mengambil data kategori" });
  }
});

app.get("/api/kategori/:id", async (req, res) => {
  if (!validId(req.params.id)) {
    return res
      .status(400)
      .json({ message: "ID kategori harus berupa bilangan bulat positif" });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM kategori_alat WHERE id_kategori = $1",
      [Number(req.params.id)],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Kategori tidak ditemukan" });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Gagal mengambil kategori:", error.message);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat mengambil data kategori" });
  }
});

app.get("/api/peminjaman", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM peminjaman ORDER BY id_peminjaman",
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gagal mengambil seluruh peminjaman:", error.message);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat mengambil data peminjaman" });
  }
});

app.get("/api/peminjaman/:id", async (req, res) => {
  if (!validId(req.params.id)) {
    return res
      .status(400)
      .json({ message: "ID peminjaman harus berupa bilangan bulat positif" });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM peminjaman WHERE id_peminjaman = $1",
      [Number(req.params.id)],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Peminjaman tidak ditemukan" });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Gagal mengambil peminjaman:", error.message);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat mengambil data peminjaman" });
  }
});

app.post("/api/peminjaman", async (req, res) => {
  const data = req.body || {};

  if (data.status === "Dikembalikan") {
    data.tanggal_kembali = tanggalHariIni();
  } else if (data.status === "Dipinjam") {
    data.tanggal_kembali = null;
  } else if (data.status === "Terlambat") {
    data.tanggal_kembali = data.tanggal_kembali || null;
  }

  if (!validPeminjaman(data)) {
    return res.status(400).json({
      message:
        "Data peminjaman tidak valid. Periksa alat, identitas, tanggal, jumlah, dan status.",
    });
  }

  try {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const alatResult = await client.query(
        "SELECT stok FROM alat WHERE id_alat = $1 FOR UPDATE",
        [Number(data.id_alat)],
      );

      if (alatResult.rowCount === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({ message: "Alat tidak ditemukan" });
      }

      const stokTersedia = Number(alatResult.rows[0].stok);

      if (stokDipakai(data.status) && stokTersedia < Number(data.jumlah)) {
        await client.query("ROLLBACK");
        return res.status(409).json({ message: "Stok alat tidak mencukupi" });
      }

      if (stokDipakai(data.status)) {
        await client.query(
          "UPDATE alat SET stok = stok - $1 WHERE id_alat = $2",
          [Number(data.jumlah), Number(data.id_alat)],
        );
      }

      const result = await client.query(
        `INSERT INTO peminjaman
         (id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [
          Number(data.id_alat),
          data.nama_peminjam.trim(),
          data.kelas.trim(),
          data.tanggal_pinjam,
          data.tanggal_kembali,
          Number(data.jumlah),
          data.status,
        ],
      );

      await client.query("COMMIT");

      return res.status(201).json({
        message: "Peminjaman berhasil ditambahkan",
        data: result.rows[0],
      });
    } catch (error) {
      await client.query("ROLLBACK");
      console.error("Gagal menambahkan peminjaman:", error.message);

      if (["23514", "23503", "23502", "22P02"].includes(error.code)) {
        return res.status(400).json({
          message:
            "Data peminjaman tidak sesuai dengan aturan database atau ID alat tidak ditemukan",
        });
      }

      return res
        .status(500)
        .json({ message: "Terjadi kesalahan saat menambahkan peminjaman" });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Gagal mendapatkan koneksi database:", error.message);

    return res.status(500).json({
      message: "Terjadi kesalahan saat menambahkan data peminjaman",
    });
  }
});

app.put("/api/peminjaman/:id", async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ message: "ID peminjaman tidak valid" });
  }

  const data = req.body || {};

  if (data.status === "Dikembalikan") {
    data.tanggal_kembali = tanggalHariIni();
  } else if (data.status === "Dipinjam") {
    data.tanggal_kembali = null;
  } else if (data.status === "Terlambat") {
    data.tanggal_kembali = data.tanggal_kembali || null;
  }

  if (!validPeminjaman(data)) {
    return res.status(400).json({
      message: "Data peminjaman tidak valid. Periksa kembali semua isian.",
    });
  }

  try {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const oldResult = await client.query(
        "SELECT * FROM peminjaman WHERE id_peminjaman = $1 FOR UPDATE",
        [Number(req.params.id)],
      );

      if (oldResult.rowCount === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({ message: "Peminjaman tidak ditemukan" });
      }

      const oldData = oldResult.rows[0];

      const idsAlat = [
        ...new Set([Number(oldData.id_alat), Number(data.id_alat)]),
      ].sort((a, b) => a - b);

      const alatResult = await client.query(
        "SELECT id_alat, stok FROM alat WHERE id_alat = ANY($1::int[]) ORDER BY id_alat FOR UPDATE",
        [idsAlat],
      );

      if (alatResult.rowCount !== idsAlat.length) {
        await client.query("ROLLBACK");
        return res.status(404).json({ message: "Alat tidak ditemukan" });
      }

      const stokById = new Map(
        alatResult.rows.map((row) => [
          Number(row.id_alat),
          Number(row.stok),
        ]),
      );

      if (stokDipakai(oldData.status)) {
        const idAlatLama = Number(oldData.id_alat);

        stokById.set(
          idAlatLama,
          stokById.get(idAlatLama) + Number(oldData.jumlah),
        );
      }

      if (stokDipakai(data.status)) {
        const idAlatBaru = Number(data.id_alat);
        const stokBaru = stokById.get(idAlatBaru);

        if (stokBaru < Number(data.jumlah)) {
          await client.query("ROLLBACK");
          return res.status(409).json({ message: "Stok alat tidak mencukupi" });
        }

        stokById.set(idAlatBaru, stokBaru - Number(data.jumlah));
      }

      for (const [idAlat, stok] of stokById.entries()) {
        await client.query("UPDATE alat SET stok = $1 WHERE id_alat = $2", [
          stok,
          idAlat,
        ]);
      }

      const result = await client.query(
        `UPDATE peminjaman SET id_alat = $1, nama_peminjam = $2, kelas = $3,
         tanggal_pinjam = $4, tanggal_kembali = $5, jumlah = $6, status = $7
         WHERE id_peminjaman = $8 RETURNING *`,
        [
          Number(data.id_alat),
          data.nama_peminjam.trim(),
          data.kelas.trim(),
          data.tanggal_pinjam,
          data.tanggal_kembali,
          Number(data.jumlah),
          data.status,
          Number(req.params.id),
        ],
      );

      await client.query("COMMIT");

      return res.status(200).json({
        message: "Peminjaman berhasil diperbarui",
        data: result.rows[0],
      });
    } catch (error) {
      await client.query("ROLLBACK");
      console.error("Gagal memperbarui peminjaman:", error.message);

      if (["23514", "23503", "23502", "22P02"].includes(error.code)) {
        return res.status(400).json({
          message: "Data peminjaman tidak sesuai dengan aturan database",
        });
      }

      return res
        .status(500)
        .json({ message: "Terjadi kesalahan saat memperbarui peminjaman" });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Gagal mendapatkan koneksi database:", error.message);

    return res.status(500).json({
      message: "Terjadi kesalahan saat memperbarui data peminjaman",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});