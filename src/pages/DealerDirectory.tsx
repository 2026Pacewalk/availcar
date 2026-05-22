import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Search, MapPin, BadgeCheck, Star, Building2 } from "lucide-react";

export default function DealerDirectory() {
  const [city, setCity] = useState(""); const [search, setSearch] = useState("");
  const { data: dealers, isLoading } = trpc.dealer.list.useQuery(city ? { city } : undefined);
  const filtered = dealers?.filter(d => !search || d.dealerName.toLowerCase().includes(search.toLowerCase()) || d.city.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="min-h-screen bg-white"><Navbar />
      <div className="pt-24 pb-12 px-4 md:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-10"><h1 className="text-3xl md:text-4xl font-bold text-gray-900 font-space">Verified <span className="text-[#F97316]">Dealers</span></h1><p className="text-gray-500 mt-2">Connect with trusted car dealers in your city</p></div>
        <div className="max-w-2xl mx-auto mb-10">
          <div className="relative mb-4"><Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" /><input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search dealers..." className="w-full bg-[#F9FAFB] border border-gray-200 rounded-2xl py-4 pl-12 pr-4 text-gray-900 placeholder-gray-400 focus:border-[#F97316] outline-none" /></div>
          <div className="flex flex-wrap justify-center gap-2">{"All|Chandigarh|Mohali|Zirakpur|Panchkula".split("|").map(c => (<button key={c} onClick={() => setCity(c === "All" ? "" : c)} className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${(c === "All" && !city) || city === c ? "bg-[#F97316] text-white" : "bg-[#F9FAFB] text-gray-500 border border-gray-200 hover:text-gray-900"}`}>{c}</button>))}</div>
        </div>
        {isLoading ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{Array.from({length:6}).map((_,i) => <div key={i} className="bg-[#F9FAFB] rounded-2xl p-6 border border-gray-200 animate-pulse"><div className="h-16 w-16 bg-gray-100 rounded-xl mb-4" /><div className="h-5 bg-gray-100 rounded w-3/4 mb-2" /><div className="h-4 bg-gray-100 rounded w-1/2" /></div>)}</div> : !filtered?.length ? <div className="text-center py-20"><Building2 className="w-16 h-16 text-gray-500 mx-auto mb-4" /><p className="text-xl text-gray-900 mb-2">No dealers found</p></div> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{filtered.map(d => (<Link key={d.id} to={d.slug && d.city ? `/dealer/${d.city.toLowerCase().replace(/\s+/g, '-')}/${d.slug}` : `/dealer/${d.id}`} className="bg-[#F9FAFB] rounded-2xl p-6 border border-gray-200 hover:border-[#F97316]/30 transition-all group"><div className="flex items-start gap-4"><div className="w-16 h-16 rounded-xl bg-[#F97316]/20 flex items-center justify-center shrink-0"><Building2 className="w-8 h-8 text-[#F97316]" /></div><div className="flex-1 min-w-0"><div className="flex items-center gap-2 mb-1"><h3 className="font-semibold text-gray-900 group-hover:text-[#F97316] transition-colors truncate">{d.dealerName}</h3>{d.verified && <BadgeCheck className="w-4 h-4 text-green-400 shrink-0" />}</div><p className="text-sm text-gray-500 flex items-center gap-1 mb-2"><MapPin className="w-3.5 h-3.5" />{d.city}</p><div className="flex items-center gap-1">{Array.from({length:5}).map((_,i) => <Star key={i} className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />)}<span className="text-xs text-gray-500 ml-1">(5.0)</span></div></div></div><div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between"><span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${d.plan === "premium" ? "bg-[#F97316]/10 text-[#F97316]" : d.plan === "featured" ? "bg-amber-500/10 text-amber-400" : "bg-gray-100 text-gray-500"}`}>{d.plan} Dealer</span><span className="text-xs text-gray-500">View Profile</span></div></Link>))}</div>}
      </div><Footer /></div>
  );
}
