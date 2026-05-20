import { useState } from "react";
import { useSearchParams, Link } from "react-router";
import { trpc } from "@/providers/trpc";
import CarCard from "@/components/CarCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SkeletonGrid } from "@/components/SkeletonCard";
import { Search, SlidersHorizontal, X, ArrowUpDown, ChevronDown } from "lucide-react";
import { CompareFloatingBar, useCompareCars } from "@/components/CompareBar";

export default function CarListing() {
  const [sp, setSp] = useSearchParams();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showSort, setShowSort] = useState(false);

  const brand = sp.get("brand") || "";
  const city = sp.get("city") || "";
  const fuelType = sp.get("fuelType") || "";
  const transmission = sp.get("transmission") || "";
  const bodyType = sp.get("bodyType") || "";
  const minPrice = sp.get("minPrice") || "";
  const maxPrice = sp.get("maxPrice") || "";
  const sortBy = sp.get("sortBy") || "";

  const { data: brands } = trpc.car.getBrands.useQuery();
  const { data: cities } = trpc.car.getCities.useQuery();
  const { data, isLoading } = trpc.car.list.useQuery({
    brand: brand || undefined, city: city || undefined, fuelType: fuelType || undefined,
    transmission: transmission || undefined, bodyType: bodyType || undefined,
    minPrice: minPrice ? Number(minPrice) : undefined, maxPrice: maxPrice ? Number(maxPrice) : undefined,
    sortBy: sortBy as any || undefined, search: searchInput || undefined, page, limit: 12,
  });
  const { count, clear } = useCompareCars();

  const updateFilter = (key: string, value: string) => {
    const n = new URLSearchParams(sp);
    if (value) n.set(key, value); else n.delete(key);
    n.delete("page"); setPage(1); setSp(n);
  };

  const clearFilters = () => { setSp(new URLSearchParams()); setPage(1); };

  const activeFilters = [brand, city, fuelType, transmission, bodyType, minPrice, maxPrice].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden pb-mobile-nav">
      <Navbar />

      <div className="pt-[52px] md:pt-14">
        {/* Search Bar */}
        <div className="bg-white border-b border-gray-200 sticky top-14 z-30">
          <div className="max-w-7xl mx-auto px-4 py-3 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={searchInput} onChange={e => { setSearchInput(e.target.value); setPage(1); }} placeholder="Search by brand, model..." className="w-full bg-gray-100 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-900 outline-none focus:border-[#F97316]" />
            </div>
            <button onClick={() => setShowFilters(!showFilters)} className="relative px-3 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 flex items-center gap-1.5 hover:bg-gray-200 transition-colors shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Filters</span>
              {activeFilters > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#F97316] text-white text-[10px] rounded-full flex items-center justify-center">{activeFilters}</span>}
            </button>
            <button onClick={() => setShowSort(!showSort)} className="px-3 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 flex items-center gap-1.5 hover:bg-gray-200 transition-colors shrink-0">
              <ArrowUpDown className="w-4 h-4" />
              <span className="hidden sm:inline">Sort</span>
            </button>
          </div>
        </div>

        {/* Mobile Bottom Sheet Filters */}
        {showFilters && (
          <div className="fixed inset-0 z-[60] md:hidden">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-sheet-fade" onClick={() => setShowFilters(false)} />
            <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[24px] max-h-[82vh] overflow-y-auto animate-sheet-slide-up shadow-[0_-8px_40px_rgba(0,0,0,0.12)]">
              {/* Drag handle */}
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 bg-gray-300 rounded-full" />
              </div>
              <div className="px-4 pb-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 text-[15px]">Filters</h3>
                <button onClick={() => setShowFilters(false)} className="p-2 -mr-2 rounded-full hover:bg-gray-100 tap-highlight">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="p-4 space-y-4">
                <MobileFilter label="Brand" value={brand} onChange={v => updateFilter("brand", v)} options={brands || []} />
                <MobileFilter label="City" value={city} onChange={v => updateFilter("city", v)} options={cities || []} />
                <MobileFilter label="Fuel Type" value={fuelType} onChange={v => updateFilter("fuelType", v)} options={["Petrol", "Diesel", "CNG", "Electric", "Hybrid"]} />
                <MobileFilter label="Transmission" value={transmission} onChange={v => updateFilter("transmission", v)} options={["Manual", "Automatic"]} />
                <MobileFilter label="Body Type" value={bodyType} onChange={v => updateFilter("bodyType", v)} options={["Hatchback", "Sedan", "SUV", "MUV", "Coupe", "Convertible"]} />
                <MobileFilter label="Budget" value={minPrice ? `${minPrice}-${maxPrice}` : ""} onChange={v => { const [a, b] = v.split("-"); updateFilter("minPrice", a || ""); updateFilter("maxPrice", b || ""); }} options={["0-300000", "300000-500000", "500000-800000", "800000-1200000", "1200000-2000000", "2000000-999999999"]} displayMap={{ "0-300000": "Under 3L", "300000-500000": "3L - 5L", "500000-800000": "5L - 8L", "800000-1200000": "8L - 12L", "1200000-2000000": "12L - 20L", "2000000-999999999": "Above 20L" }} />
                <div className="flex gap-3 pt-3 pb-4">
                  <button onClick={clearFilters} className="flex-1 py-3 border border-gray-200 rounded-2xl text-[13px] font-semibold text-gray-600 bg-gray-50 active:bg-gray-100 transition-colors">Clear All</button>
                  <button onClick={() => setShowFilters(false)} className="flex-1 py-3 bg-[#F97316] text-white rounded-2xl text-[13px] font-semibold shadow-sm active:bg-[#ea580c] transition-colors">Apply</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Desktop Filters Sidebar */}
        <div className="max-w-7xl mx-auto px-4 py-4 flex gap-4">
          <aside className="hidden md:block w-64 shrink-0 space-y-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-gray-900 text-sm">Filters</h3>
              {activeFilters > 0 && <button onClick={clearFilters} className="text-xs text-[#F97316] font-medium">Clear All</button>}
            </div>
            <DesktopFilter label="Brand" value={brand} onChange={v => updateFilter("brand", v)} options={brands || []} />
            <DesktopFilter label="City" value={city} onChange={v => updateFilter("city", v)} options={cities || []} />
            <DesktopFilter label="Fuel Type" value={fuelType} onChange={v => updateFilter("fuelType", v)} options={["Petrol", "Diesel", "CNG", "Electric", "Hybrid"]} />
            <DesktopFilter label="Transmission" value={transmission} onChange={v => updateFilter("transmission", v)} options={["Manual", "Automatic"]} />
            <DesktopFilter label="Body Type" value={bodyType} onChange={v => updateFilter("bodyType", v)} options={["Hatchback", "Sedan", "SUV", "MUV", "Coupe", "Convertible"]} />
          </aside>

          {/* Results */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-500">{data?.total ?? 0} cars found</p>
              {activeFilters > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {brand && <FilterChip label={`Brand: ${brand}`} onRemove={() => updateFilter("brand", "")} />}
                  {city && <FilterChip label={`City: ${city}`} onRemove={() => updateFilter("city", "")} />}
                  {fuelType && <FilterChip label={fuelType} onRemove={() => updateFilter("fuelType", "")} />}
                  {transmission && <FilterChip label={transmission} onRemove={() => updateFilter("transmission", "")} />}
                  {bodyType && <FilterChip label={bodyType} onRemove={() => updateFilter("bodyType", "")} />}
                </div>
              )}
            </div>

            {/* Sort dropdown */}
            {showSort && (
              <div className="mb-3 flex flex-wrap gap-1.5">
                {["price_asc", "price_desc", "newest", "oldest", "km_asc"].map(s => (
                  <button key={s} onClick={() => { updateFilter("sortBy", s); setShowSort(false); }} className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${sortBy === s ? "border-[#F97316] text-[#F97316] bg-orange-50" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                    {s.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}
                  </button>
                ))}
              </div>
            )}

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <SkeletonGrid count={6} />
              </div>
            ) : data?.items?.length ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.items.map(car => <CarCard key={car.id} car={car} />)}
                </div>
                {data.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-6">
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 text-sm font-medium border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50">Prev</button>
                    <span className="text-sm text-gray-600">Page {page} of {data.totalPages}</span>
                    <button onClick={() => setPage(p => Math.min(data.totalPages, p + 1))} disabled={page === data.totalPages} className="px-4 py-2 text-sm font-medium border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50">Next</button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16"><p className="text-gray-500">No cars match your criteria.</p><button onClick={clearFilters} className="mt-3 text-[#F97316] text-sm font-medium">Clear all filters</button></div>
            )}
          </div>
        </div>
      </div>

      <Footer />
      <CompareFloatingBar count={count} onClear={clear} />
    </div>
  );
}

function DesktopFilter({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-3">
      <p className="text-xs font-semibold text-gray-700 mb-2">{label}</p>
      <div className="space-y-1 max-h-36 overflow-y-auto">
        <button onClick={() => onChange("")} className={`block w-full text-left px-2 py-1 rounded text-xs ${!value ? "text-[#F97316] font-medium bg-orange-50" : "text-gray-600 hover:bg-gray-50"}`}>All</button>
        {options.map(o => (
          <button key={o} onClick={() => onChange(o)} className={`block w-full text-left px-2 py-1 rounded text-xs ${value === o ? "text-[#F97316] font-medium bg-orange-50" : "text-gray-600 hover:bg-gray-50"}`}>{o}</button>
        ))}
      </div>
    </div>
  );
}

function MobileFilter({ label, value, onChange, options, displayMap }: { label: string; value: string; onChange: (v: string) => void; options: string[]; displayMap?: Record<string, string> }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium text-gray-700">
        <span>{label}{value ? `: ${displayMap?.[value] || value}` : ""}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="px-3 pb-2 space-y-1">
          <button onClick={() => onChange("")} className={`block w-full text-left px-2 py-1.5 rounded text-xs ${!value ? "text-[#F97316] font-medium bg-orange-50" : "text-gray-600"}`}>All</button>
          {options.map(o => (
            <button key={o} onClick={() => onChange(o)} className={`block w-full text-left px-2 py-1.5 rounded text-xs ${value === o ? "text-[#F97316] font-medium bg-orange-50" : "text-gray-600"}`}>{displayMap?.[o] || o}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-50 text-[#F97316] text-[10px] font-medium rounded-full">
      {label}
      <button onClick={onRemove}><X className="w-3 h-3" /></button>
    </span>
  );
}
