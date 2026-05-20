import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Scale, X } from "lucide-react";

export function useCompareCars() {
  const [compareIds, setCompareIds] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem("compare_cars") || "[]"); } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem("compare_cars", JSON.stringify(compareIds));
  }, [compareIds]);

  const add = (id: number) => {
    if (compareIds.includes(id)) return false;
    if (compareIds.length >= 4) return false;
    setCompareIds([...compareIds, id]);
    return true;
  };
  const remove = (id: number) => setCompareIds(compareIds.filter(c => c !== id));
  const clear = () => setCompareIds([]);
  const isInCompare = (id: number) => compareIds.includes(id);

  return { compareIds, add, remove, clear, isInCompare, count: compareIds.length };
}

export function CompareFloatingBar({ count, onClear }: { count: number; onClear: () => void }) {
  if (count === 0) return null;
  return (
    <div className="fixed bottom-16 left-0 right-0 z-40 md:bottom-4 px-4 animate-in slide-in-from-bottom-full duration-300">
      <div className="max-w-lg mx-auto bg-gray-900 text-white rounded-2xl p-3 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#F97316] rounded-xl flex items-center justify-center">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">{count} car{count > 1 ? "s" : ""} selected</p>
            <p className="text-xs text-gray-400">Tap to compare side by side</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/compare" className="px-4 py-2 bg-[#F97316] text-white text-sm font-semibold rounded-xl hover:bg-[#F97316]/90 transition-colors">Compare</Link>
          <button onClick={onClear} className="p-2 text-gray-400 hover:text-white transition-colors"><X className="w-4 h-4" /></button>
        </div>
      </div>
    </div>
  );
}
