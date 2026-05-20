import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Phone, MessageCircle, X, CreditCard, PlusCircle, Scale } from "lucide-react";

export default function FloatingActionButton() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;

  // Hide on dashboard pages and login pages
  if (path.startsWith("/dealer-dashboard") || path.startsWith("/admin") || path.startsWith("/login")) {
    return null;
  }

  const actions = [
    { label: "Contact", icon: Phone, onClick: () => { navigate("/contact"); setOpen(false); }, color: "bg-[#F97316]" },
    { label: "Compare", icon: Scale, onClick: () => { navigate("/compare"); setOpen(false); }, color: "bg-blue-500" },
    { label: "List Inventory", icon: PlusCircle, onClick: () => { navigate("/sell-car"); setOpen(false); }, color: "bg-emerald-500" },
    { label: "Car Loan", icon: CreditCard, onClick: () => { navigate("/car-loan"); setOpen(false); }, color: "bg-purple-500" },
  ];

  return (
    <div className="fixed bottom-[72px] right-4 z-40 flex flex-col items-end gap-2 md:hidden">
      {/* Expanded actions */}
      {open && (
        <div className="flex flex-col items-end gap-2 mb-1 animate-fade-in-up">
          {actions.map((action) => (
            <button
              key={action.label}
              onClick={action.onClick}
              className="flex items-center gap-2 tap-scale"
            >
              <span className="text-[11px] font-medium text-gray-600 bg-white/90 backdrop-blur px-2.5 py-1 rounded-lg shadow-sm border border-gray-100">
                {action.label}
              </span>
              <div className={`w-10 h-10 ${action.color} rounded-full flex items-center justify-center shadow-lg`}>
                <action.icon className="w-4 h-4 text-white" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Main FAB */}
      <button
        onClick={() => setOpen(!open)}
        className={`w-[52px] h-[52px] rounded-full flex items-center justify-center shadow-lg transition-all duration-300 tap-scale ${
          open
            ? "bg-gray-800 rotate-0"
            : "bg-[#F97316] fab-pulse"
        }`}
      >
        {open ? (
          <X className="w-5 h-5 text-white" />
        ) : (
          <MessageCircle className="w-5 h-5 text-white" />
        )}
      </button>
    </div>
  );
}
