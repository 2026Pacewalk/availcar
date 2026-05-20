import { Link } from "react-router";
import { Car, Phone, Mail, MapPin, Shield } from "lucide-react";

const links = {
  company: [
    { to: "/about", label: "About Us" },
    { to: "/contact", label: "Contact" },
    { to: "/dealers", label: "Verified Dealers" },
  ],
  services: [
    { to: "/cars", label: "Find Used Cars" },
    { to: "/sell-car", label: "List Your Inventory" },
    { to: "/car-loan", label: "Car Loan" },
    { to: "/compare", label: "Compare Cars" },
  ],
  support: [
    { to: "/faq", label: "FAQ & Help" },
    { to: "/contact", label: "Contact Us" },
    { to: "/contact", label: "Report Issue" },
  ],
  legal: [
    { to: "/terms", label: "Terms & Conditions" },
    { to: "/privacy", label: "Privacy Policy" },
    { to: "/disclaimer", label: "Disclaimer" },
    { to: "/cookies", label: "Cookie Policy" },
    { to: "/refund", label: "Refund Policy" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-10 md:py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#F97316] flex items-center justify-center">
                <Car className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold">Avail<span className="text-[#F97316]">car</span></span>
            </Link>
            <p className="text-gray-400 text-xs leading-relaxed mb-4">India's trusted used car listing platform. Connecting buyers with verified car dealers.</p>
            <div className="space-y-2">
              <a href="tel:+919876543210" className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors"><Phone className="w-3.5 h-3.5" />+91 98765 43210</a>
              <a href="mailto:support@availcar.com" className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors"><Mail className="w-3.5 h-3.5" />support@availcar.com</a>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Company</h4>
            <ul className="space-y-2">{links.company.map(l => <li key={l.to}><Link to={l.to} className="text-xs text-gray-400 hover:text-white transition-colors">{l.label}</Link></li>)}</ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Services</h4>
            <ul className="space-y-2">{links.services.map(l => <li key={l.to}><Link to={l.to} className="text-xs text-gray-400 hover:text-white transition-colors">{l.label}</Link></li>)}</ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Support</h4>
            <ul className="space-y-2">{links.support.map(l => <li key={l.to}><Link to={l.to} className="text-xs text-gray-400 hover:text-white transition-colors">{l.label}</Link></li>)}</ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Legal</h4>
            <ul className="space-y-2">{links.legal.map(l => <li key={l.to}><Link to={l.to} className="text-xs text-gray-400 hover:text-white transition-colors">{l.label}</Link></li>)}</ul>
          </div>
        </div>
        {/* Disclaimer */}
        <div className="border-t border-gray-800 pt-6 mb-6">
          <div className="flex items-start gap-2">
            <Shield className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-gray-500 leading-relaxed">Availcar is a listing and lead-generation platform. Vehicle ownership, pricing, availability, documentation, inspection, warranty, and final transaction are managed between the customer and the listed dealer. Availcar does not own, sell, or guarantee any vehicle.</p>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">&copy; {new Date().getFullYear()} Availcar.com. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/contact" className="text-xs text-gray-500 hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/contact" className="text-xs text-gray-500 hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
