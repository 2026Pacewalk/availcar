import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Terms() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-24 pb-12 px-4 md:px-6 lg:px-8 max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Terms &amp; Conditions</h1>
        <div className="prose prose-sm text-gray-600 max-w-none space-y-4">
          <p><strong>Last Updated:</strong> May 19, 2026</p>
          <h2 className="text-lg font-bold text-gray-900 mt-6">1. Introduction</h2>
          <p>Welcome to Availcar.com. These Terms &amp; Conditions govern your use of our platform. By accessing or using Availcar, you agree to be bound by these terms.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">2. Platform Nature</h2>
          <p>Availcar is a listing and lead-generation platform for used cars. Availcar does not own, sell, inspect, certify, finance, or guarantee any vehicle listed on the platform unless specifically mentioned. All vehicles are listed by verified dealers and individual sellers.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">3. User Eligibility</h2>
          <p>You must be at least 18 years old to use our platform. By using Availcar, you represent that you have the legal capacity to enter into a binding agreement.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">4. Seller Obligations</h2>
          <p>Sellers (dealers and individual owners) must provide accurate information about their vehicles. Any false, misleading, or fraudulent listings may result in account suspension or termination. Sellers are responsible for the accuracy of vehicle details, pricing, availability, and documentation.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">5. Buyer Obligations</h2>
          <p>Buyers must provide accurate contact information when submitting inquiries. Buyers understand that Availcar facilitates connections between buyers and sellers but does not mediate transactions.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">6. Prohibited Activities</h2>
          <p>Users may not: post false or misleading information; attempt to bypass the lead inquiry system; use the platform for illegal purposes; scrape or copy content without permission; interfere with platform operations.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">7. Limitation of Liability</h2>
          <p>Availcar is not liable for any disputes, damages, or losses arising from transactions between buyers and sellers. Vehicle ownership, pricing, availability, documentation, inspection, warranty, and final transaction are managed between the customer and the listed seller.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">8. Account Termination</h2>
          <p>Availcar reserves the right to suspend or terminate any account that violates these terms or engages in fraudulent activity.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">9. Governing Law</h2>
          <p>These terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in Chandigarh.</p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
