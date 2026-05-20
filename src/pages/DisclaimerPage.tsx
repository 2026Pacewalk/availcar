import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Shield } from "lucide-react";

export default function DisclaimerPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-24 pb-12 px-4 md:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-8 h-8 text-[#F97316]" />
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Disclaimer</h1>
        </div>
        <div className="prose prose-sm text-gray-600 max-w-none space-y-4">
          <p><strong>Last Updated:</strong> May 19, 2026</p>

          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-6 mb-6">
            <p className="text-gray-800 font-medium">Availcar is a listing and lead-generation platform. Availcar does not own, sell, inspect, certify, finance, or guarantee any vehicle unless specifically mentioned.</p>
          </div>

          <h2 className="text-lg font-bold text-gray-900 mt-6">1. No Direct Sales</h2>
          <p>Availcar does not directly sell cars. All vehicles listed on the platform are owned and managed by third-party dealers and individual sellers. Availcar acts solely as an intermediary platform connecting buyers with sellers.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">2. Vehicle Information</h2>
          <p>All vehicle details including specifications, pricing, condition, features, and availability are provided by the listing seller. Availcar does not independently verify all claims made by sellers, though we may mark select listings as verified.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">3. Transaction Responsibility</h2>
          <p>Final price negotiation, documentation, vehicle inspection, insurance, payment, ownership transfer, and delivery are the sole responsibility of the buyer and seller. Availcar is not a party to any transaction between users.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">4. No Warranty</h2>
          <p>Availcar provides no warranties of any kind regarding the vehicles listed, including warranties of merchantability, fitness for a particular purpose, or non-infringement. Buyers should conduct their own due diligence before purchasing.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">5. Verified Badges</h2>
          <p>Verified badges indicate that a seller or listing has undergone a review process by Availcar admin. However, this verification does not constitute a guarantee of the vehicle's condition, price, or legal status.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">6. Lead Generation</h2>
          <p>When you submit an inquiry, your contact details are shared with the relevant seller. Availcar stores these leads for analytics and quality improvement purposes.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">7. Changes</h2>
          <p>Availcar reserves the right to modify this disclaimer at any time. Continued use of the platform after changes constitutes acceptance of the updated terms.</p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
