import { Suspense } from "react";
import { getBarangLab } from "./actions";
import InventarisClient from "@/components/InventarisClient";

type PageProps = {
  searchParams: Promise<{
    search?: string;
    status?: string;
    kategori?: string;
    sort?: string;
  }>;
};

async function InventarisContent({ searchParams }: PageProps) {
  const params = await searchParams;

  const currentFilters = {
    search: params.search || "",
    status: params.status || "all",
    kategori: params.kategori || "all",
    sort: params.sort || "terbaru",
  };

  const { items, stats } = await getBarangLab(currentFilters);

  return (
    <InventarisClient
      items={items}
      stats={stats}
      currentFilters={currentFilters}
    />
  );
}

export default function HomePage({ searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#12181B] flex items-center justify-center text-sm text-[#8A9BA5]">
          Memuat data inventaris laboratorium...
        </div>
      }
    >
      <InventarisContent searchParams={searchParams} />
    </Suspense>
  );
}
