import { useState, useEffect, useCallback } from "react";
import { Link, useLocation } from "react-router";
import {
  Car, Menu, X, Home, Search, CircleDollarSign, Building2,
  Scale, Phone, LogIn, Shield, User, BookOpen, ChevronRight, Sparkles
} from "lucide-react";

const menuItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/cars", label: "Find Used Cars", icon: Search },
  { to: "/cars?condition=used", label: "Used Cars", icon: Car },
  { to: "/cars?condition=new", label: "New Cars", icon: Sparkles },
  { to: "/sell-car", label: "List Your Inventory", icon: CircleDollarSign },
  { to: "/car-loan", label: "Car Loan", icon: BookOpen },
  { to: "/compare", label: "Compare Cars", icon: Scale },
  { to: "/dealers", label: "Verified Dealers", icon: Building2 },
  { to: "/contact", label: "Contact", icon: Phone },
  { to: "/about", label: "About", icon: Shield },
];

const authItems = [
  { to: "/dealer-login", label: "Dealer Login", icon: LogIn },
  { to: "/seller-login", label: "Seller Login", icon: User },
  { to: "/login", label: "Admin Login", icon: Shield },
];

const legalItems = [
  { to: "/terms", label: "Terms & Conditions" },
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/disclaimer", label: "Disclaimer" },
  { to: "/faq", label: "FAQ" },
  { to: "/cookies", label: "Cookie Policy" },
  { to: "/refund", label: "Refund Policy" },
];

export default function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 10);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  // Lock body scroll when drawer open
  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [drawerOpen]);

  // Close drawer on route change
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname, location.search]);

  const isActive = (to: string) => {
    if (to === "/") return location.pathname === "/";
    return location.pathname === to.split("?")[0];
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-xl shadow-[0_1px_12px_rgba(0,0,0,0.06)] border-b border-gray-100/80"
            : "bg-white border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-[52px] md:h-14">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0 active:scale-95 transition-transform">
            <div className="w-8 h-8 rounded-lg bg-[#F97316] flex items-center justify-center shadow-sm">
              <Car className="w-[18px] h-[18px] text-white" />
            </div>
            <span className="text-[17px] font-bold tracking-tight text-gray-900">
              Avail<span className="text-[#F97316]">car</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-0.5">
            {["/cars", "/sell-car", "/pricing", "/car-loan", "/dealers", "/compare"].map((path) => {
              const labels: Record<string, string> = {
                "/cars": "Find Used Cars",
                "/sell-car": "List Inventory",
                "/pricing": "Pricing",
                "/car-loan": "Car Loan",
                "/dealers": "Dealers",
                "/compare": "Compare",
              };
              return (
                <Link
                  key={path}
                  to={path}
                  className={`px-3 py-1.5 text-[13px] font-medium rounded-lg transition-colors ${
                    isActive(path)
                      ? "text-[#F97316] bg-orange-50"
                      : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  {labels[path]}
                </Link>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <Link
              to="/dealer-login"
              className="hidden md:flex items-center gap-1.5 px-4 py-2 bg-[#F97316] text-white text-[13px] font-medium rounded-xl hover:bg-[#ea580c] transition-colors shadow-sm shadow-orange-200"
            >
              <User className="w-3.5 h-3.5" />
              Dealer Login
            </Link>
            <button
              onClick={() => setDrawerOpen(true)}
              className="md:hidden p-2 -mr-2 text-gray-600 active:text-[#F97316] transition-colors tap-highlight"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* ===== MOBILE RIGHT-SIDE DRAWER ===== */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          {/* Backdrop overlay */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-drawer-fade"
            onClick={() => setDrawerOpen(false)}
          />

          {/* Drawer panel */}
          <div className="absolute top-0 right-0 bottom-0 w-[85vw] max-w-[340px] bg-white rounded-l-[24px] shadow-[-4px_0_40px_rgba(0,0,0,0.12)] animate-drawer-slide flex flex-col overflow-hidden">
            {/* Drawer Header */}
            <div className="px-5 pt-5 pb-4 border-b border-gray-100">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F97316] flex items-center justify-center shadow-sm">
                    <Car className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900 leading-tight">Availcar</h2>
                    <p className="text-[11px] text-gray-400 mt-0.5">Discover Dealer-Listed Used Cars</p>
                  </div>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors mt-0.5"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              {/* User mini card */}
              <div className="mt-4 p-3 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#F97316] to-[#ea580c] flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-gray-900 truncate">Welcome Guest</p>
                    <p className="text-[11px] text-gray-400 truncate">Sign in for personalized experience</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300" />
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="flex-1 overflow-y-auto py-2">
              <div className="px-3 space-y-0.5">
                {menuItems.map((item) => {
                  const active = isActive(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-3.5 px-3 py-3 rounded-xl transition-all duration-200 tap-highlight ${
                        active
                          ? "bg-orange-50 text-[#F97316]"
                          : "text-gray-700 hover:bg-gray-50 active:bg-gray-100"
                      }`}
                    >
                      <item.icon
                        className={`w-[18px] h-[18px] shrink-0 ${active ? "stroke-[2.5]" : "stroke-2"}`}
                      />
                      <span className={`text-[14px] ${active ? "font-semibold" : "font-medium"}`}>
                        {item.label}
                      </span>
                      {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#F97316]" />}
                    </Link>
                  );
                })}
              </div>

              {/* Divider */}
              <div className="mx-5 my-3 border-t border-gray-100" />

              {/* Auth section */}
              <div className="px-3 space-y-0.5">
                <p className="px-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-1">
                  Account
                </p>
                {authItems.map((item) => {
                  const active = isActive(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-3.5 px-3 py-3 rounded-xl transition-all duration-200 tap-highlight ${
                        active
                          ? "bg-orange-50 text-[#F97316]"
                          : "text-gray-700 hover:bg-gray-50 active:bg-gray-100"
                      }`}
                    >
                      <item.icon
                        className={`w-[18px] h-[18px] shrink-0 ${active ? "stroke-[2.5]" : "stroke-2"}`}
                      />
                      <span className={`text-[14px] ${active ? "font-semibold" : "font-medium"}`}>
                        {item.label}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Legal Links */}
            <div className="px-3 pb-2">
              <p className="px-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-1">Support</p>
              <Link to="/faq" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-gray-700 hover:bg-gray-50 transition-all">
                <BookOpen className="w-[18px] h-[18px] shrink-0 stroke-2" />
                <span className="text-[14px] font-medium">FAQ & Help</span>
              </Link>
              <div className="flex flex-wrap gap-x-3 gap-y-1 px-3 pt-1 pb-2">
                {legalItems.slice(0, 4).map(item => (
                  <Link key={item.to} to={item.to} onClick={() => setDrawerOpen(false)} className="text-[11px] text-gray-400 hover:text-gray-600 transition-colors">{item.label}</Link>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-gray-100 bg-gray-50/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-[12px] text-gray-500">+91 98765 43210</span>
                </div>
                <span className="text-[11px] text-gray-300">v2.0</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
