"use server";

import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";

export type FilterParams = {
  search?: string;
  status?: string;
  kategori?: string;
  sort?: string;
};

// 1. READ & SEARCH: Mengambil daftar barang + fitur pencarian 'contains' & filter
export async function getBarangLab(params?: FilterParams) {
  const search = params?.search?.trim() || "";
  const status = params?.status || "all";
  const kategori = params?.kategori || "all";
  const sort = params?.sort || "terbaru";

  // Menyusun kondisi WHERE secara dinamis
  const whereClause: Prisma.BarangLabWhereInput = {};

  // Syarat Rubrik: Pencarian kata kunci menggunakan 'contains' pada Prisma findMany
  if (search) {
    whereClause.OR = [
      { namaBarang: { contains: search, mode: "insensitive" } },
      { kodeBarang: { contains: search, mode: "insensitive" } },
      { lokasi: { contains: search, mode: "insensitive" } },
    ];
  }

  // Filter status ketersediaan (Tersedia / Dipinjam)
  if (status === "tersedia") {
    whereClause.tersedia = true;
  } else if (status === "dipinjam") {
    whereClause.tersedia = false;
  }

  // Filter kategori perangkat lab
  if (kategori && kategori !== "all") {
    whereClause.kategori = kategori;
  }

  // Pengaturan urutan data
  let orderByClause: Prisma.BarangLabOrderByWithRelationInput = {
    createdAt: "desc",
  };
  if (sort === "nama-asc") {
    orderByClause = { namaBarang: "asc" };
  } else if (sort === "stok-sedikit") {
    orderByClause = { jumlah: "asc" };
  }

  // Jalankan kueri utama & hitung ringkasan status untuk badge sidebar secara paralel
  const [items, totalAll, totalTersedia, totalDipinjam] = await Promise.all([
    prisma.barangLab.findMany({
      where: whereClause,
      orderBy: orderByClause,
    }),
    prisma.barangLab.count(),
    prisma.barangLab.count({ where: { tersedia: true } }),
    prisma.barangLab.count({ where: { tersedia: false } }),
  ]);

  return {
    items,
    stats: {
      totalAll,
      totalTersedia,
      totalDipinjam,
    },
  };
}

// 2. CREATE: Menambahkan data barang lab baru ke PostgreSQL
export async function createBarang(formData: FormData) {
  const kodeBarang = String(formData.get("kodeBarang") || "")
    .trim()
    .toUpperCase();
  const namaBarang = String(formData.get("namaBarang") || "").trim();
  const kategori = String(formData.get("kategori") || "").trim();
  const lokasi = String(formData.get("lokasi") || "").trim();
  const jumlah = Number(formData.get("jumlah"));
  const tersedia = formData.get("tersedia") === "true";

  // Validasi input kosong (syarat rubrik dimensi 2)
  if (!kodeBarang || !namaBarang || !kategori || !lokasi) {
    return { error: "Kode, nama barang, kategori, dan lokasi wajib diisi." };
  }

  if (Number.isNaN(jumlah) || jumlah < 0) {
    return { error: "Jumlah stok harus berupa angka 0 atau lebih." };
  }

  try {
    await prisma.barangLab.create({
      data: {
        kodeBarang,
        namaBarang,
        kategori,
        lokasi,
        jumlah,
        tersedia,
      },
    });

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    // Menangkap error jika kodeBarang sudah terdaftar (@unique)
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        error: `Kode barang "${kodeBarang}" sudah terdaftar di sistem.`,
      };
    }
    return { error: "Terjadi kesalahan saat menyimpan data ke database." };
  }
}

// 3. UPDATE: Memperbarui data barang lab berdasarkan ID
export async function updateBarang(formData: FormData) {
  const id = Number(formData.get("id"));
  const kodeBarang = String(formData.get("kodeBarang") || "")
    .trim()
    .toUpperCase();
  const namaBarang = String(formData.get("namaBarang") || "").trim();
  const kategori = String(formData.get("kategori") || "").trim();
  const lokasi = String(formData.get("lokasi") || "").trim();
  const jumlah = Number(formData.get("jumlah"));
  const tersedia = formData.get("tersedia") === "true";

  if (!id || !kodeBarang || !namaBarang || !kategori || !lokasi) {
    return { error: "Data tidak lengkap untuk diperbarui." };
  }

  if (Number.isNaN(jumlah) || jumlah < 0) {
    return { error: "Jumlah stok harus berupa angka 0 atau lebih." };
  }

  try {
    await prisma.barangLab.update({
      where: { id },
      data: {
        kodeBarang,
        namaBarang,
        kategori,
        lokasi,
        jumlah,
        tersedia,
      },
    });

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        error: `Kode barang "${kodeBarang}" sudah digunakan barang lain.`,
      };
    }
    return { error: "Gagal memperbarui data barang." };
  }
}

// 4. DELETE: Menghapus data barang lab secara permanen
export async function deleteBarang(id: number) {
  if (!id) {
    return { error: "ID barang tidak valid." };
  }

  try {
    await prisma.barangLab.delete({
      where: { id },
    });

    revalidatePath("/");
    return { success: true };
  } catch {
    return { error: "Gagal menghapus data barang." };
  }
}
