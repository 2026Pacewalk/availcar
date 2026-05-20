import { useEffect, useState } from "react";
import { Link } from "react-router";
import { CarCardSkeleton } from "./LoadingSkeleton";
import { Clock, X } from "lucide-react";

interface Car {
  id: number; brand: string; model: string; variant: string;
  year: number; price: string; kmDriven: number; fuelType: string;
  transmission: string; images: string[]; registrationCity: string | null;
  status: string; featured: boolean; dealerName: string | null;
}

const SESSION_KEY = "availcar_session";

function getSessionId() {
  let sid = localStorage.getItem(SESSION_KEY);
  if (!sid) { sid = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem(SESSION_KEY, sid); }
  return sid;
}

export function trackView(carId: number) {
  try {
    const key = "recently_viewed";
    const views: number[] = JSON.parse(localStorage.getItem(key) || "[]");
    const filtered = views.filter(id => id !== carId);
    filtered.unshift(carId);
    localStorage.setItem(key, JSON.stringify(filtered.slice(0, 12)));
  } catch { /* ignore */ }
}

export function useRecentlyViewed() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ids = JSON.parse(localStorage.getItem("recently_viewed") || "[]") as number[];
    if (ids.length === 0) { setLoading(false); return; }
    fetch(`/api/trpc/car.getByIds?input=${encodeURIComponent(JSON.stringify({ ids }))}`)
      .then(r => r.json())
      .then(d => { setCars(d.result?.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return { cars, loading };
}

export default function RecentlyViewed() {
  const { cars, loading } = useRecentlyViewed();
  const [dismissed, setDismissed] = useState(false);

  if (loading) {
    return (
      <section className="py-12 px-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-2 mb-6"><Clock className="w-5 h-5 text-[#F97316]" /><h2 className="text-xl font-bold text-gray-900 font-space">Recently Viewed</h2></div>
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide">
          {[1,2,3,4].map(i => <div key={i} className="min-w-[260px] snap-start"><CarCardSkeleton /></div>)}
        </div>
      </section>
    );
  }

  if (cars.length === 0 || dismissed) return null;

  return (
    <section className="py-12 px-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2"><Clock className="w-5 h-5 text-[#F97316]" /><h2 className="text-xl font-bold text-gray-900 font-space">Recently Viewed</h2></div>
        <button onClick={() => setDismissed(true)} className="p-2 text-gray-400 hover:text-gray-600 transition-colors"><X className="w-4 h-4" /></button>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide -mx-4 px-4">
        {cars.map(car => (
          <Link key={car.id} to={`/car/${car.id}`} className="min-w-[260px] max-w-[260px] snap-start bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow group">
            <div className="aspect-[4/3] relative overflow-hidden">
              <img src={Array.isArray(car.images) ? car.images[0] : "/cars/hero-bg.jpg"} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              {car.featured && <span className="absolute top-2 left-2 bg-[#F97316] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Featured</span>}
            </div>
            <div className="p-3">
              <p className="text-sm font-semibold text-gray-900 truncate">{car.brand} {car.model}</p>
              <p className="text-xs text-gray-500">{car.variant} · {car.year}</p>
              <p className="text-sm font-bold text-[#F97316] mt-1">Rs.{Number(car.price).toLocaleString()}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
