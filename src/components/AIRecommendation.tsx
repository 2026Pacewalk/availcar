import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { Sparkles, Wallet, Users, Briefcase, ChevronRight, Zap } from "lucide-react";

const useCases = [
  { id: "family", label: "Family Car", icon: Users, desc: "Spacious, safe, comfortable", filters: { bodyType: "suv", minPrice: 500000, maxPrice: 2000000 } },
  { id: "daily", label: "Daily Commute", icon: Zap, desc: "Fuel efficient, compact, reliable", filters: { bodyType: "hatchback", fuelType: "petrol", minPrice: 300000, maxPrice: 1000000 } },
  { id: "business", label: "Business", icon: Briefcase, desc: "Premium, professional, status", filters: { bodyType: "sedan", minPrice: 1500000, maxPrice: 5000000 } },
  { id: "budget", label: "Best Value", icon: Wallet, desc: "Maximum features, minimum price", filters: { minPrice: 200000, maxPrice: 800000 } },
];

export default function AIRecommendation() {
  const [selected, setSelected] = useState<string | null>(null);
  const useCase = useCases.find(u => u.id === selected);

  const { data: cars, isLoading } = trpc.car.list.useQuery(
    {
      bodyType: useCase?.filters.bodyType as any,
      fuelType: useCase?.filters.fuelType as any,
      minPrice: useCase?.filters.minPrice,
      maxPrice: useCase?.filters.maxPrice,
      status: "available",
      limit: 4,
      page: 1,
      sortBy: "price_asc",
    },
    { enabled: !!selected }
  );

  return (
    <section className="py-16 px-4 max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-[#F97316]/10 text-[#F97316] px-4 py-1.5 rounded-full text-sm font-medium mb-4">
          <Sparkles className="w-4 h-4" /> AI Powered
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 font-space">Find Your Perfect Car</h2>
        <p className="text-gray-500 mt-2">Tell us how you will use the car, we will recommend the best options</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {useCases.map(uc => (
          <button
            key={uc.id}
            onClick={() => setSelected(selected === uc.id ? null : uc.id)}
            className={`p-5 rounded-2xl border-2 text-left transition-all ${
              selected === uc.id
                ? "border-[#F97316] bg-[#F97316]/5 shadow-lg shadow-orange-500/10"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <uc.icon className={`w-8 h-8 mb-3 ${selected === uc.id ? "text-[#F97316]" : "text-gray-400"}`} />
            <p className="font-semibold text-gray-900 text-sm">{uc.label}</p>
            <p className="text-xs text-gray-500 mt-1">{uc.desc}</p>
          </button>
        ))}
      </div>

      {selected && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {isLoading ? (
            <div className="flex justify-center py-8"><div className="w-8 h-8 border-2 border-[#F97316] border-t-transparent rounded-full animate-spin" /></div>
          ) : cars?.items && cars.items.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {cars.items.map(car => (
                <Link key={car.id} to={`/car/${car.id}`} className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all group">
                  <div className="aspect-[4/3] relative overflow-hidden">
                    <img src={Array.isArray(car.images) ? car.images[0] : "/cars/hero-bg.jpg"} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-4">
                    <p className="font-semibold text-gray-900 text-sm">{car.brand} {car.model}</p>
                    <p className="text-xs text-gray-500">{car.variant} · {car.year}</p>
                    <div className="flex items-center justify-between mt-2">
                      <p className="font-bold text-[#F97316]">Rs.{Number(car.price).toLocaleString()}</p>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-2xl"><p className="text-gray-500">No cars match this criteria right now. <Link to="/cars" className="text-[#F97316] font-medium">Browse all cars</Link></p></div>
          )}
        </div>
      )}
    </section>
  );
}
