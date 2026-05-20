import { Phone, MessageCircle, CreditCard, Heart, Share2, Filter, ArrowUpDown, Plus } from "lucide-react";
import { Link } from "react-router";

interface FloatingAction {
  icon: React.ElementType;
  label: string;
  onClick?: () => void;
  to?: string;
  variant?: "primary" | "secondary" | "whatsapp";
}

interface FloatingActionsProps {
  actions: FloatingAction[];
}

const variantStyles = {
  primary: "bg-[#F97316] text-white shadow-lg shadow-orange-500/30",
  secondary: "bg-gray-900 text-white shadow-lg shadow-gray-500/30",
  whatsapp: "bg-green-500 text-white shadow-lg shadow-green-500/30",
};

export default function FloatingActions({ actions }: FloatingActionsProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-gray-200 p-3 md:hidden">
      <div className="flex items-center justify-around gap-2">
        {actions.map((action, i) => {
          const btnClasses = `flex flex-col items-center gap-0.5 py-2 px-3 rounded-xl min-w-[64px] transition-all active:scale-95 ${variantStyles[action.variant || "primary"]}`;
          const content = (
            <>
              <action.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{action.label}</span>
            </>
          );
          if (action.to) {
            return (
              <Link key={i} to={action.to} className={btnClasses}>
                {content}
              </Link>
            );
          }
          return (
            <button key={i} onClick={action.onClick} className={btnClasses}>
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Preset floating action sets for common pages
export function CarDetailActions({ onContact, dealerPhone }: { onContact: () => void; dealerPhone?: string }) {
  const actions: FloatingAction[] = [
    { icon: Phone, label: "Contact", onClick: onContact, variant: "primary" },
    { icon: MessageCircle, label: "WhatsApp", onClick: () => window.open(`https://wa.me/${dealerPhone?.replace(/\D/g, "") || "919876543210"}`, "_blank"), variant: "whatsapp" },
    { icon: CreditCard, label: "Loan", to: "/car-loan", variant: "secondary" },
  ];
  return <FloatingActions actions={actions} />;
}

export function CarListingActions({ onFilter }: { onFilter: () => void }) {
  const actions: FloatingAction[] = [
    { icon: Filter, label: "Filters", onClick: onFilter, variant: "primary" },
    { icon: ArrowUpDown, label: "Sort", variant: "secondary" },
    { icon: CreditCard, label: "Loan", to: "/car-loan", variant: "secondary" },
  ];
  return <FloatingActions actions={actions} />;
}
