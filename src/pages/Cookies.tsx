import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Cookies() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-24 pb-12 px-4 md:px-6 lg:px-8 max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Cookie Policy</h1>
        <div className="prose prose-sm text-gray-600 max-w-none space-y-4">
          <p><strong>Last Updated:</strong> May 19, 2026</p>
          <h2 className="text-lg font-bold text-gray-900 mt-6">1. What Are Cookies</h2>
          <p>Cookies are small text files stored on your device when you visit websites. They help websites remember your preferences and improve your browsing experience.</p>
          <h2 className="text-lg font-bold text-gray-900 mt-6">2. How We Use Cookies</h2>
          <p>We use cookies for: essential site functionality; remembering your preferences; analyzing site traffic and usage; improving our services; session management.</p>
          <h2 className="text-lg font-bold text-gray-900 mt-6">3. Types of Cookies</h2>
          <p><strong>Essential cookies:</strong> Required for the website to function properly.</p>
          <p><strong>Preference cookies:</strong> Remember your settings and preferences.</p>
          <p><strong>Analytics cookies:</strong> Help us understand how visitors interact with our site.</p>
          <h2 className="text-lg font-bold text-gray-900 mt-6">4. Managing Cookies</h2>
          <p>You can control and manage cookies through your browser settings. You can choose to block or delete cookies. However, this may affect the functionality of our website.</p>
          <h2 className="text-lg font-bold text-gray-900 mt-6">5. Third-Party Cookies</h2>
          <p>We do not use third-party advertising cookies. Any third-party cookies are limited to analytics services that help us improve the platform.</p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
