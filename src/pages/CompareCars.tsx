import { useState, useEffect } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { X, Plus, Check, Scale, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function CompareCars() {
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => { const stored = localStorage.getItem("compare_cars"); if (stored) setCompareIds(JSON.parse(stored)); }, []);
  useEffect(() => { localStorage.setItem("compare_cars", JSON.stringify(compareIds)); }, [compareIds]);

  const { data: compareCars } = trpc.car.list.useQuery({ page: 1, limit: 20 }, { enabled: compareIds.length > 0 });
  const { data: searchResults } = trpc.car.list.useQuery({ search, page: 1, limit: 10 }, { enabled: showAdd && search.length > 0 });

  const addToCompare = (id: number) => { if (compareIds.includes(id) || compareIds.length >= 3) return; setCompareIds([...compareIds, id]); setShowAdd(false); setSearch(""); };
  const removeFromCompare = (id: number) => setCompareIds(compareIds.filter(c => c !== id));
  const cars = compareCars?.items.filter(c => compareIds.includes(c.id)) || [];
  const specs = [{key:"brand",l:"Brand"},{key:"model",l:"Model"},{key:"variant",l:"Variant"},{key:"year",l:"Year"},{key:"price",l:"Price"},{key:"kmDriven",l:"KM Driven"},{key:"fuelType",l:"Fuel Type"},{key:"transmission",l:"Transmission"},{key:"ownership",l:"Ownership"},{key:"registrationCity",l:"City"},{key:"engine",l:"Engine"},{key:"mileage",l:"Mileage"},{key:"color",l:"Color"},{key:"condition",l:"Condition"}];
  const fmt = (car: any, k: string) => { const v = car[k]; if (v == null) return "N/A"; if (k === "price") return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(v)); if (k === "kmDriven") return v.toLocaleString(); if (k === "ownership") return `${v}${["st","nd","rd","th","th"][v-1]} Owner`; return String(v); };

  return (
    <div className="min-h-screen bg-white"><Navbar />
      <div className="pt-24 pb-12 px-4 md:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-10"><h1 className="text-3xl md:text-4xl font-bold text-gray-900 font-space mb-4">Compare <span className="text-[#F97316]">Cars</span></h1><p className="text-gray-500">Compare up to 3 cars side by side</p></div>
        {!cars.length ? <div className="text-center py-20 bg-[#F9FAFB] rounded-2xl border border-gray-200"><Scale className="w-16 h-16 text-gray-500 mx-auto mb-4" /><p className="text-xl text-gray-900 mb-2">No cars to compare</p><button onClick={() => setShowAdd(true)} className="inline-flex items-center gap-2 bg-[#F97316] text-white font-semibold py-3 px-6 rounded-xl"><Plus className="w-5 h-5" />Add Car</button></div> : <>
          <div className="flex items-center justify-between mb-6"><span className="text-sm text-gray-500">{cars.length}/3 cars selected</span><div className="flex gap-2">{cars.length < 3 && <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-4 py-2 bg-[#F97316] text-white text-sm font-medium rounded-xl"><Plus className="w-4 h-4" />Add Car</button>}<button onClick={() => setCompareIds([])} className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-500 text-sm font-medium rounded-xl hover:text-gray-900"><X className="w-4 h-4" />Clear</button></div></div>
          <div className="overflow-x-auto">
            <table className="w-full"><thead><tr><th className="text-left p-4 text-gray-500 font-medium min-w-[140px]">Spec</th>{cars.map(c => <th key={c.id} className="p-4 min-w-[220px]"><div className="bg-[#F9FAFB] rounded-2xl border border-gray-200 overflow-hidden"><div className="aspect-video relative"><img src={c.images && Array.isArray(c.images) && c.images.length > 0 ? c.images[0] : ""} alt="" className="w-full h-full object-cover" /><button onClick={() => removeFromCompare(c.id)} className="absolute top-2 right-2 p-1.5 bg-[#F9FAFB]/80 text-gray-900 rounded-full hover:bg-red-500/80 transition-colors"><X className="w-3.5 h-3.5" /></button></div><div className="p-3"><p className="text-sm font-semibold text-gray-900">{c.brand} {c.model}</p><p className="text-xs text-[#F97316] font-medium">{new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(c.price))}</p></div></div></th>)}{cars.length < 3 && <th className="p-4 min-w-[220px]"><button onClick={() => setShowAdd(true)} className="w-full h-full min-h-[200px] bg-[#F9FAFB] rounded-2xl border border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 text-gray-500 hover:border-[#F97316]/30 hover:text-gray-900 transition-all"><Plus className="w-8 h-8" /><span className="text-sm">Add Car</span></button></th>}</tr></thead>
              <tbody>{specs.map(({key,l}) => (<tr key={key} className="border-b border-gray-200"><td className="p-4 text-sm font-medium text-gray-500">{l}</td>{cars.map(c => <td key={c.id} className="p-4 text-sm text-gray-900 text-center capitalize">{fmt(c, key)}</td>)}{cars.length < 3 && <td />}</tr>))}</tbody>
            </table>
          </div>
        </>}
        {showAdd && <div className="fixed inset-0 z-50 bg-white/98 backdrop-blur-xl flex items-start justify-center pt-24 px-4"><div className="bg-[#F9FAFB] rounded-2xl p-6 border border-gray-200 w-full max-w-lg"><div className="flex items-center justify-between mb-4"><h3 className="font-semibold text-gray-900 font-space">Add Car to Compare</h3><button onClick={() => setShowAdd(false)} className="p-1.5 text-gray-500 hover:text-gray-900"><X className="w-5 h-5" /></button></div><div className="relative mb-4"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search cars..." className="bg-gray-100 border-gray-200 text-gray-900 pl-10" autoFocus /></div><div className="max-h-80 overflow-y-auto space-y-2">{searchResults?.items.map(c => (<button key={c.id} onClick={() => addToCompare(c.id)} disabled={compareIds.includes(c.id)} className="w-full flex items-center gap-3 p-3 bg-gray-100 rounded-xl hover:bg-gray-100 transition-colors disabled:opacity-40 text-left"><div className="w-14 h-10 rounded-lg overflow-hidden shrink-0"><img src={c.images && Array.isArray(c.images) && c.images.length > 0 ? c.images[0] : ""} alt="" className="w-full h-full object-cover" /></div><div className="flex-1 min-w-0"><p className="text-sm font-medium text-gray-900 truncate">{c.brand} {c.model}</p><p className="text-xs text-[#F97316]">{new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(c.price))}</p></div>{compareIds.includes(c.id) ? <Check className="w-4 h-4 text-green-400 shrink-0" /> : <Plus className="w-4 h-4 text-gray-500 shrink-0" />}</button>))}</div></div></div>}
      </div><Footer /></div>
  );
}
