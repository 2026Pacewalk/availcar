import { Link, useLocation } from "react-router";
import { Home, Search, PlusCircle, CreditCard, User } from "lucide-react";

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/cars", label: "Search", icon: Search },
  { to: "/sell-car", label: "Sell", icon: PlusCircle },
  { to: "/car-loan", label: "Loan", icon: CreditCard },
  { to: "/dealer-login", label: "Account", icon: User },
];

export default function MobileBottomNav() {
  const location = useLocation();
  const path = location.pathname;

  // Hide on dashboard pages
  if (path.startsWith("/dealer-dashboard") || path.startsWith("/admin")) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      {/* Top gradient fade */}
      <div className="h-6 bg-gradient-to-t from-white/80 to-transparent pointer-events-none" />

      <div className="bg-white/90 backdrop-blur-xl border-t border-gray-200/80 safe-area-pb">
        <div className="flex items-center justify-around px-1">
          {navItems.map((item) => {
            const isActive = item.to === "/" ? path === "/" : path.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative flex flex-col items-center gap-[2px] py-2 px-3 min-w-[56px] tap-scale tap-highlight transition-colors ${
                  isActive ? "text-[#F97316]" : "text-gray-400"
                }`}
              >
                {isActive && (
                  <span className="absolute -top-[1px] left-1/2 -translate-x-1/2 w-8 h-[2.5px] bg-[#F97316] rounded-full" />
                )}
                <item.icon
                  className={`w-[22px] h-[22px] ${
                    isActive ? "stroke-[2.5]" : "stroke-2"
                  }`}
                />
                <span className={`text-[10px] leading-tight ${isActive ? "font-semibold" : "font-medium"}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
