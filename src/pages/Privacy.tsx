import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Privacy() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-24 pb-12 px-4 md:px-6 lg:px-8 max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Privacy Policy</h1>
        <div className="prose prose-sm text-gray-600 max-w-none space-y-4">
          <p><strong>Last Updated:</strong> May 19, 2026</p>
          <h2 className="text-lg font-bold text-gray-900 mt-6">1. Information We Collect</h2>
          <p>We collect information you provide directly: name, mobile number, email, city, and car preferences. For sellers, we also collect business details and vehicle information.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">2. How We Use Your Information</h2>
          <p>We use your information to: connect buyers with sellers; process inquiries and loan applications; verify seller accounts; improve our platform; send service-related communications.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">3. Information Sharing</h2>
          <p>When you submit an inquiry about a car, your name, mobile number, and city are shared with the respective seller (dealer or individual owner). We do not sell your personal information to third parties for marketing purposes.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">4. Data Security</h2>
          <p>We implement industry-standard security measures to protect your personal information. Passwords are encrypted using bcrypt. All data transmission uses HTTPS encryption.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">5. Cookies</h2>
          <p>We use cookies to improve your browsing experience, remember your preferences, and analyze site traffic. You can disable cookies in your browser settings.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">6. Your Rights</h2>
          <p>You have the right to: access your personal data; request correction of inaccurate data; request deletion of your data; opt out of marketing communications.</p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">7. Contact Us</h2>
          <p>For privacy-related queries, contact us at <a href="mailto:support@availcar.com" className="text-[#F97316]">support@availcar.com</a>.</p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
