"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BarangLab } from "@prisma/client";
import {
  Ban,
  Box,
  Cable,
  Camera,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  ExternalLink,
  FileCheck,
  Layers,
  MapPin,
  Monitor,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Router,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { createBarang, deleteBarang, updateBarang } from "@/app/actions";

type Props = {
  items: BarangLab[];
  stats: {
    totalAll: number;
    totalTersedia: number;
    totalDipinjam: number;
    totalTidakTersedia: number;
  };
  currentFilters: {
    search: string;
    status: string;
    kategori: string;
    sort: string;
  };
};

const KATEGORI_LIST = [
  "Jaringan",
  "Perangkat Keras",
  "Multimedia",
  "IoT & Mikrokontroler",
  "Aksesoris",
];

function getCategoryIcon(kategori: string) {
  switch (kategori) {
    case "Jaringan":
      return <Router className="w-5 h-5 text-[#3DD598]" />;
    case "Perangkat Keras":
      return <Monitor className="w-5 h-5 text-[#38BDF8]" />;
    case "Multimedia":
      return <Camera className="w-5 h-5 text-[#F472B6]" />;
    case "IoT & Mikrokontroler":
      return <Cpu className="w-5 h-5 text-[#FBBF24]" />;
    case "Aksesoris":
      return <Cable className="w-5 h-5 text-[#A78BFA]" />;
    default:
      return <Package className="w-5 h-5 text-[#3DD598]" />;
  }
}

export default function InventarisClient({
  items,
  stats,
  currentFilters,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [searchInput, setSearchInput] = useState(currentFilters.search);

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BarangLab | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deletingItem, setDeletingItem] = useState<BarangLab | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setSearchInput(currentFilters.search);
  }, [currentFilters.search]);

  function updateQueryParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all" || (key === "sort" && value === "terbaru")) {
      params.delete(key);
    } else {
      params.set(key, value);
    }

    const queryString = params.toString();
    startTransition(() => {
      router.replace(queryString ? `${pathname}?${queryString}` : pathname);
    });
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== currentFilters.search) {
        updateQueryParam("search", searchInput);
      }
    }, 350);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  function handleResetFilters() {
    setSearchInput("");
    startTransition(() => {
      router.replace(pathname);
    });
  }

  function openCreateModal() {
    setEditingItem(null);
    setFormError(null);
    setIsFormModalOpen(true);
  }

  function openEditModal(item: BarangLab) {
    setEditingItem(item);
    setFormError(null);
    setIsFormModalOpen(true);
  }

  async function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const result = editingItem
      ? await updateBarang(formData)
      : await createBarang(formData);

    setIsSubmitting(false);

    if (result?.error) {
      setFormError(result.error);
      return;
    }

    setIsFormModalOpen(false);
    setEditingItem(null);
    router.refresh();
  }

  async function handleConfirmDelete() {
    if (!deletingItem) return;
    setIsDeleting(true);

    await deleteBarang(deletingItem.id);

    setIsDeleting(false);
    setDeletingItem(null);
    router.refresh();
  }

  const hasActiveFilters =
    Boolean(currentFilters.search) ||
    currentFilters.status !== "all" ||
    currentFilters.kategori !== "all" ||
    currentFilters.sort !== "terbaru";

  return (
    <div className="min-h-screen flex flex-col bg-[#12181B]">
      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-30 border-b border-[#232F36] bg-[#161E22]/95 backdrop-blur-md">
        <div className="max-w-360 mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#3DD598]/15 border border-[#3DD598]/30 flex items-center justify-center">
              <Layers className="w-5 h-5 text-[#3DD598]" />
            </div>
            <div>
              <span className="font-semibold text-base tracking-tight text-white">
                inventarislab
              </span>
              <span className="font-semibold text-base text-[#3DD598]">
                .unpas
              </span>
            </div>
          </div>


          {/* Right Status & User Badge */}
          <div className="flex items-center gap-3">
            <div
              title="Reiza Mohamad Aliditia"
              className="w-9 h-9 rounded-full bg-[#FBBF24] text-[#12181B] font-semibold text-sm flex items-center justify-center"
            >
              RM
            </div>
          </div>
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 max-w-360 w-full mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6">
        {/* LEFT SIDEBAR FILTER */}
        <aside className="w-full lg:w-72 shrink-0 space-y-5">
          {/* Header Sidebar */}
          <div className="flex items-baseline justify-between">
            <h1 className="text-xl font-semibold text-white tracking-tight">
              Perangkat Lab
            </h1>
            <span className="text-xs text-[#8A9BA5]">
              <strong className="text-white font-semibold">
                {stats.totalAll}
              </strong>{" "}
              total aset
            </span>
          </div>

          <div className="bg-[#161E22] border border-[#232F36] rounded-xl p-4 space-y-5">
            {/* Status Filter Cards (2x2 Grid) */}
            <div className="space-y-2.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#7C8E99]">
                Status Ketersediaan
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updateQueryParam("status", "all")}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-xs font-medium transition ${
                    currentFilters.status === "all"
                      ? "bg-[#1D2B2A] border-[#3DD598] text-white"
                      : "bg-[#12181B] border-[#232F36] text-[#8A9BA5] hover:border-[#34454F]"
                  }`}
                >
                  <span>Semua</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                      currentFilters.status === "all"
                        ? "bg-[#3DD598] text-[#0E1714]"
                        : "bg-[#1F292F] text-[#9FB0BA]"
                    }`}
                  >
                    {stats.totalAll}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => updateQueryParam("status", "Tersedia")}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-xs font-medium transition ${
                    currentFilters.status === "Tersedia"
                      ? "bg-[#1D2B2A] border-[#3DD598] text-white"
                      : "bg-[#12181B] border-[#232F36] text-[#8A9BA5] hover:border-[#34454F]"
                  }`}
                >
                  <span>Tersedia</span>
                  <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-[#1F292F] text-[#3DD598]">
                    {stats.totalTersedia}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => updateQueryParam("status", "Dipinjam")}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-xs font-medium transition ${
                    currentFilters.status === "Dipinjam"
                      ? "bg-[#2C221E] border-[#F59E0B] text-white"
                      : "bg-[#12181B] border-[#232F36] text-[#8A9BA5] hover:border-[#34454F]"
                  }`}
                >
                  <span>Dipinjam</span>
                  <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-[#1F292F] text-[#FBBF24]">
                    {stats.totalDipinjam}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => updateQueryParam("status", "Tidak Tersedia")}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-xs font-medium transition ${
                    currentFilters.status === "Tidak Tersedia"
                      ? "bg-[#2C1A1D] border-[#EF4444] text-white"
                      : "bg-[#12181B] border-[#232F36] text-[#8A9BA5] hover:border-[#34454F]"
                  }`}
                >
                  <span>Tidak Ada</span>
                  <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-[#1F292F] text-[#F87171]">
                    {stats.totalTidakTersedia}
                  </span>
                </button>
              </div>
            </div>

            {/* Sort By */}
            <div className="space-y-2">
              <label
                htmlFor="sort-select"
                className="text-[11px] font-semibold uppercase tracking-wider text-[#7C8E99]"
              >
                Urutkan Data
              </label>
              <div className="relative">
                <SlidersHorizontal className="w-4 h-4 text-[#7C8E99] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="sort-select"
                  value={currentFilters.sort}
                  onChange={(e) => updateQueryParam("sort", e.target.value)}
                  className="w-full bg-[#12181B] border border-[#232F36] focus:border-[#3DD598] rounded-lg pl-9 pr-3 py-2 text-xs text-white outline-none transition"
                >
                  <option value="terbaru">Terbaru Ditambahkan</option>
                  <option value="nama-asc">Nama Barang (A - Z)</option>
                  <option value="stok-sedikit">Stok Paling Sedikit</option>
                </select>
              </div>
            </div>

            {/* Category Filter */}
            <div className="space-y-2">
              <label
                htmlFor="kategori-select"
                className="text-[11px] font-semibold uppercase tracking-wider text-[#7C8E99]"
              >
                Kategori Perangkat
              </label>
              <select
                id="kategori-select"
                value={currentFilters.kategori}
                onChange={(e) => updateQueryParam("kategori", e.target.value)}
                className="w-full bg-[#12181B] border border-[#232F36] focus:border-[#3DD598] rounded-lg px-3 py-2 text-xs text-white outline-none transition"
              >
                <option value="all">Semua Kategori</option>
                {KATEGORI_LIST.map((kat) => (
                  <option key={kat} value={kat}>
                    {kat}
                  </option>
                ))}
              </select>
            </div>

            {/* Reset Filter Button */}
            <button
              type="button"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-[#28353C] text-xs font-medium text-[#9FB0BA] hover:text-white hover:bg-[#1D272D] disabled:opacity-40 disabled:pointer-events-none transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filter
            </button>
          </div>
        </aside>

        {/* RIGHT CONTENT AREA */}
        <main className="flex-1 min-w-0 space-y-4">
          {/* Top Action & Search Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search Input (Prisma contains) */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#7C8E99] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari nama perangkat, kode LAB-xxx, atau lokasi ruang..."
                className="w-full bg-[#161E22] border border-[#232F36] focus:border-[#3DD598] rounded-xl pl-10 pr-9 py-2.5 text-sm text-white placeholder:text-[#6A7B85] outline-none transition"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  aria-label="Hapus kata kunci"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7C8E99] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Add Button */}
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 bg-[#3DD598] hover:bg-[#34C087] text-[#0D1914] font-semibold text-sm px-4 py-2.5 rounded-xl transition shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              Tambah Barang
            </button>
          </div>

          {/* Sub-header info bar */}
          <div className="flex items-center justify-between text-xs text-[#8A9BA5] px-1">
            <span>
              Menampilkan{" "}
              <strong className="text-white font-semibold">
                {items.length}
              </strong>{" "}
              perangkat laboratorium
              {isPending && (
                <span className="ml-2 text-[#3DD598]">Memperbarui data...</span>
              )}
            </span>
            <span className="hidden sm:inline text-[#6A7B85]">
              Kueri Prisma ORM: findMany + contains
            </span>
          </div>

          {/* INVENTORY LIST */}
          {items.length === 0 ? (
            <div className="bg-[#161E22] border border-[#232F36] rounded-xl p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#1E292F] border border-[#2B3942] flex items-center justify-center mx-auto">
                <Box className="w-6 h-6 text-[#7C8E99]" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-white">
                  Data perangkat tidak ditemukan
                </h2>
                <p className="text-xs text-[#8A9BA5] max-w-md mx-auto">
                  {hasActiveFilters
                    ? "Tidak ada barang yang cocok dengan kata kunci atau filter yang dipilih."
                    : "Database Supabase masih kosong. Klik tombol Tambah Barang untuk mencatat aset lab pertama."}
                </p>
              </div>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3DD598] hover:underline pt-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Tampilkan semua perangkat
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-1.5 bg-[#3DD598] text-[#0D1914] font-semibold text-xs px-3.5 py-2 rounded-lg mt-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Barang Pertama
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {items.map((item) => {
                const isLowStock = item.jumlah <= 2;

                return (
                  <div
                    key={item.id}
                    className="group bg-[#161E22] hover:bg-[#1B2429] border border-[#232F36] hover:border-[#32434D] rounded-xl p-4 transition"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      {/* Left: Icon + Product Info */}
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-[#1F2A30] border border-[#2B3942] flex items-center justify-center shrink-0">
                          {getCategoryIcon(item.kategori)}
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm sm:text-base font-semibold text-white truncate">
                              {item.namaBarang}
                            </h3>
                            <span className="px-2 py-0.5 rounded-md bg-[#222E35] border border-[#2F3F48] text-[11px] font-medium text-[#9FB0BA]">
                              {item.kodeBarang}
                            </span>
                            {item.suratIzin && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#38BDF8]/15 border border-[#38BDF8]/30 text-[11px] font-medium text-[#38BDF8]">
                                <FileCheck className="w-3 h-3" />
                                Wajib Surat Izin
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8A9BA5]">
                            <span>{item.kategori}</span>
                            <span className="text-[#384852]">•</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#7C8E99]" />
                              {item.lokasi}
                            </span>
                            <span className="text-[#384852]">•</span>
                            <span className="inline-flex items-center gap-1.5">
                              Stok:{" "}
                              <strong className="text-white font-semibold">
                                {item.jumlah} unit
                              </strong>
                              {isLowStock && (
                                <span className="text-[11px] font-medium text-[#F87171]">
                                  (menipis)
                                </span>
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Status Column + Direct Edit & Delete Actions */}
                      <div className="flex items-center justify-between md:justify-end gap-4 sm:gap-6 pt-3 md:pt-0 border-t md:border-t-0 border-[#232F36]">
                        {/* Status Column */}
                        <div className="text-left md:text-right">
                          <div className="text-[10px] uppercase tracking-wider text-[#6A7B85] mb-1">
                            Status
                          </div>
                          {item.status === "Tersedia" && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#3DD598]/15 border border-[#3DD598]/30 text-xs font-medium text-[#3DD598]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Tersedia
                            </span>
                          )}
                          {item.status === "Dipinjam" && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/30 text-xs font-medium text-[#FBBF24]">
                              <Clock className="w-3.5 h-3.5" />
                              Sedang Dipinjam
                            </span>
                          )}
                          {item.status === "Tidak Tersedia" && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EF4444]/15 border border-[#EF4444]/30 text-xs font-medium text-[#F87171]">
                              <Ban className="w-3.5 h-3.5" />
                              Tidak Tersedia
                            </span>
                          )}
                        </div>

                        {/* Direct Actions */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F2A30] hover:bg-[#28363E] border border-[#2E3D46] text-xs font-medium text-[#E2E8F0] transition cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5 text-[#3DD598]" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingItem(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#261B1E] hover:bg-[#362227] border border-[#42282E] text-xs font-medium text-[#F87171] transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Hapus
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* MODAL CREATE & UPDATE BARANG */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#161E22] border border-[#2A373F] rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#232F36]">
              <h2 className="text-base font-semibold text-white">
                {editingItem ? "Edit Data Perangkat" : "Tambah Perangkat Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setIsFormModalOpen(false)}
                className="text-[#8A9BA5] hover:text-white p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
              {editingItem && (
                <input type="hidden" name="id" value={editingItem.id} />
              )}

              {formError && (
                <div className="p-3 rounded-lg bg-[#2C1A1D] border border-[#5A2B32] text-xs text-[#FCA5A5]">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#CBD5E1]">
                    Kode Barang <span className="text-[#F87171]">*</span>
                  </label>
                  <input
                    name="kodeBarang"
                    defaultValue={editingItem?.kodeBarang || ""}
                    placeholder="Contoh: LAB-001"
                    required
                    className="w-full bg-[#12181B] border border-[#26333B] focus:border-[#3DD598] rounded-lg px-3 py-2 text-sm text-white uppercase outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#CBD5E1]">
                    Kategori <span className="text-[#F87171]">*</span>
                  </label>
                  <select
                    name="kategori"
                    defaultValue={editingItem?.kategori || "Jaringan"}
                    className="w-full bg-[#12181B] border border-[#26333B] focus:border-[#3DD598] rounded-lg px-3 py-2 text-sm text-white outline-none"
                  >
                    {KATEGORI_LIST.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#CBD5E1]">
                  Nama Perangkat <span className="text-[#F87171]">*</span>
                </label>
                <input
                  name="namaBarang"
                  defaultValue={editingItem?.namaBarang || ""}
                  placeholder="Contoh: Router MikroTik RB750Gr3"
                  required
                  className="w-full bg-[#12181B] border border-[#26333B] focus:border-[#3DD598] rounded-lg px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#CBD5E1]">
                    Lokasi Penyimpanan <span className="text-[#F87171]">*</span>
                  </label>
                  <input
                    name="lokasi"
                    defaultValue={editingItem?.lokasi || ""}
                    placeholder="Contoh: Lab Jaringan Lt. 3"
                    required
                    className="w-full bg-[#12181B] border border-[#26333B] focus:border-[#3DD598] rounded-lg px-3 py-2 text-sm text-white outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#CBD5E1]">
                    Jumlah Unit <span className="text-[#F87171]">*</span>
                  </label>
                  <input
                    type="number"
                    name="jumlah"
                    min={0}
                    defaultValue={editingItem?.jumlah ?? 1}
                    required
                    className="w-full bg-[#12181B] border border-[#26333B] focus:border-[#3DD598] rounded-lg px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#CBD5E1]">
                    Status Ketersediaan
                  </label>
                  <select
                    name="status"
                    defaultValue={editingItem?.status || "Tersedia"}
                    className="w-full bg-[#12181B] border border-[#26333B] focus:border-[#3DD598] rounded-lg px-3 py-2 text-sm text-white outline-none"
                  >
                    <option value="Tersedia">Tersedia di Lab</option>
                    <option value="Dipinjam">Sedang Dipinjam</option>
                    <option value="Tidak Tersedia">
                      Tidak Tersedia / Rusak
                    </option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#CBD5E1]">
                    Syarat Peminjaman
                  </label>
                  <select
                    name="suratIzin"
                    defaultValue={
                      editingItem ? String(editingItem.suratIzin) : "false"
                    }
                    className="w-full bg-[#12181B] border border-[#26333B] focus:border-[#3DD598] rounded-lg px-3 py-2 text-sm text-white outline-none"
                  >
                    <option value="false">Tanpa Surat Izin</option>
                    <option value="true">Wajib Surat Izin</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#232F36]">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#28353C] text-xs font-medium text-[#9FB0BA] hover:text-white"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-[#3DD598] hover:bg-[#34C087] text-[#0D1914] text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting
                    ? "Menyimpan..."
                    : editingItem
                      ? "Simpan Perubahan"
                      : "Simpan ke Database"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI DELETE */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-[#161E22] border border-[#2A373F] rounded-2xl p-5 space-y-4 shadow-2xl">
            <div className="space-y-1.5">
              <h2 className="text-base font-semibold text-white">
                Hapus Perangkat Ini?
              </h2>
              <p className="text-xs text-[#9FB0BA] leading-relaxed">
                Perangkat{" "}
                <strong className="text-white">
                  {deletingItem.namaBarang}
                </strong>{" "}
                ({deletingItem.kodeBarang}) akan dihapus secara permanen dari
                tabel <code className="text-[#3DD598]">BarangLab</code> di
                Supabase.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="px-3.5 py-2 rounded-lg border border-[#28353C] text-xs font-medium text-[#9FB0BA] hover:text-white"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-3.5 py-2 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus Permanen"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
