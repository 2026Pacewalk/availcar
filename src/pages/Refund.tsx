import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Refund() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-24 pb-12 px-4 md:px-6 lg:px-8 max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Refund &amp; Cancellation Policy</h1>
        <div className="prose prose-sm text-gray-600 max-w-none space-y-4">
          <p><strong>Last Updated:</strong> May 19, 2026</p>
          <h2 className="text-lg font-bold text-gray-900 mt-6">1. Free Listings</h2>
          <p>Availcar offers free car listings for verified dealers and approved individual sellers. No charges apply for basic listing services.</p>
          <h2 className="text-lg font-bold text-gray-900 mt-6">2. Paid Plans (If Applicable)</h2>
          <p>If paid listing plans are introduced in the future, the following refund policy will apply: Subscription fees are non-refundable once the listing is published. Refunds may be considered on a case-by-case basis for technical failures preventing listing display.</p>
          <h2 className="text-lg font-bold text-gray-900 mt-6">3. Cancellation</h2>
          <p>Sellers can cancel (delete) their listings at any time through their dashboard. Cancellation does not entitle the seller to any refund for paid services already consumed.</p>
          <h2 className="text-lg font-bold text-gray-900 mt-6">4. No Transaction Refunds</h2>
          <p>Availcar does not process car purchases or payments between buyers and sellers. All financial transactions occur directly between the buyer and seller. Availcar is not responsible for any payment disputes.</p>
          <h2 className="text-lg font-bold text-gray-900 mt-6">5. Contact</h2>
          <p>For refund-related queries, contact us at <a href="mailto:support@availcar.com" className="text-[#F97316]">support@availcar.com</a>.</p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
