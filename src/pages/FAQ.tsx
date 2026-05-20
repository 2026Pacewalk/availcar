import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ChevronDown } from "lucide-react";

const faqs = [
  { q: "What is Availcar?", a: "Availcar is a used car listing and lead-generation platform that connects buyers with verified car dealers and individual sellers. We do not sell cars directly." },
  { q: "Does Availcar sell cars directly?", a: "No. Availcar does not own, sell, inspect, or guarantee any vehicle. All cars are listed by third-party dealers and individual sellers. Buyers submit inquiries, and sellers contact them directly." },
  { q: "Who can list cars on Availcar?", a: "Both verified car dealers and individual car owners can list their used cars on Availcar. Dealers must complete a verification process. Individual sellers must register and get admin approval before listing." },
  { q: "Can individual owners sell cars on Availcar?", a: "Yes! Individual owners can register as sellers, submit their car details, and after admin approval, their listing will appear on the website. Buyers can then contact them through the inquiry form." },
  { q: "How do buyers contact sellers?", a: "Buyers browse listings and click Contact Seller. They fill a simple form with name, mobile, and city. After submission, the seller's contact number is displayed, and the seller is notified of the inquiry." },
  { q: "Why do I need to fill a form before seeing the contact number?", a: "The form helps sellers filter genuine buyers and maintain a record of inquiries. It also helps us protect seller privacy and track inquiry quality." },
  { q: "Is Availcar responsible for vehicle condition?", a: "No. Availcar is a listing platform only. Vehicle condition, documentation, pricing, and legal status are the responsibility of the seller. Buyers should always inspect vehicles and verify documents before purchase." },
  { q: "How are dealers verified?", a: "Dealers submit their business documents, GST (if applicable), and contact details. Our admin team reviews and approves verified dealers. Verified dealers get a badge on their listings." },
  { q: "How can I apply for a car loan?", a: "Use our Car Loan inquiry form. Submit your details, and our finance partners will contact you with loan options for your desired vehicle." },
  { q: "How can I mark my car as sold?", a: "Login to your dealer or seller dashboard, go to My Listings, and update the status of your car to Sold. This removes it from active listings." },
  { q: "How can I report a fake listing?", a: "Contact us through the Contact page or email support@availcar.com with the listing URL and details. Our team will investigate and take appropriate action." },
  { q: "Is my personal information secure?", a: "Yes. We use industry-standard security measures including encrypted passwords and HTTPS transmission. Your contact details are only shared with the seller you inquire about." },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-24 pb-12 px-4 md:px-6 lg:px-8 max-w-3xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Frequently Asked Questions</h1>
        <p className="text-gray-500 mb-8">Everything you need to know about Availcar</p>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="border border-gray-200 rounded-2xl overflow-hidden">
              <button onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors">
                <span className="font-medium text-gray-900 text-sm pr-4">{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${open === i ? "rotate-180" : ""}`} />
              </button>
              {open === i && <div className="px-4 pb-4 text-sm text-gray-600 leading-relaxed">{faq.a}</div>}
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
