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

// 1. READ & SEARCH
export async function getBarangLab(params?: FilterParams) {
  const search = params?.search?.trim() || "";
  const status = params?.status || "all";
  const kategori = params?.kategori || "all";
  const sort = params?.sort || "terbaru";

  const whereClause: Prisma.BarangLabWhereInput = {};

  if (search) {
    whereClause.OR = [
      { namaBarang: { contains: search, mode: "insensitive" } },
      { kodeBarang: { contains: search, mode: "insensitive" } },
      { lokasi: { contains: search, mode: "insensitive" } },
    ];
  }

  if (status && status !== "all") {
    whereClause.status = status;
  }

  if (kategori && kategori !== "all") {
    whereClause.kategori = kategori;
  }

  let orderByClause: Prisma.BarangLabOrderByWithRelationInput = {
    createdAt: "desc",
  };
  if (sort === "nama-asc") {
    orderByClause = { namaBarang: "asc" };
  } else if (sort === "stok-sedikit") {
    orderByClause = { jumlah: "asc" };
  }

  const [items, totalAll, totalTersedia, totalDipinjam, totalTidakTersedia] =
    await Promise.all([
      prisma.barangLab.findMany({
        where: whereClause,
        orderBy: orderByClause,
      }),
      prisma.barangLab.count(),
      prisma.barangLab.count({ where: { status: "Tersedia" } }),
      prisma.barangLab.count({ where: { status: "Dipinjam" } }),
      prisma.barangLab.count({ where: { status: "Tidak Tersedia" } }),
    ]);

  return {
    items,
    stats: {
      totalAll,
      totalTersedia,
      totalDipinjam,
      totalTidakTersedia,
    },
  };
}

// 2. CREATE
export async function createBarang(formData: FormData) {
  const kodeBarang = String(formData.get("kodeBarang") || "")
    .trim()
    .toUpperCase();
  const namaBarang = String(formData.get("namaBarang") || "").trim();
  const kategori = String(formData.get("kategori") || "").trim();
  const lokasi = String(formData.get("lokasi") || "").trim();
  const jumlah = Number(formData.get("jumlah"));
  const status = String(formData.get("status") || "Tersedia").trim();
  const suratIzin = formData.get("suratIzin") === "true";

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
        status,
        jumlah,
        suratIzin,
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
        error: `Kode barang "${kodeBarang}" sudah terdaftar di sistem.`,
      };
    }
    return { error: "Terjadi kesalahan saat menyimpan data ke database." };
  }
}

// 3. UPDATE
export async function updateBarang(formData: FormData) {
  const id = Number(formData.get("id"));
  const kodeBarang = String(formData.get("kodeBarang") || "")
    .trim()
    .toUpperCase();
  const namaBarang = String(formData.get("namaBarang") || "").trim();
  const kategori = String(formData.get("kategori") || "").trim();
  const lokasi = String(formData.get("lokasi") || "").trim();
  const jumlah = Number(formData.get("jumlah"));
  const status = String(formData.get("status") || "Tersedia").trim();
  const suratIzin = formData.get("suratIzin") === "true";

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
        status,
        jumlah,
        suratIzin,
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

// 4. DELETE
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
