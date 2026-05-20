import { Routes, Route } from 'react-router'
import ToastProvider from './components/ToastProvider'
import MobileBottomNav from './components/MobileBottomNav'
import FloatingActionButton from './components/FloatingActionButton'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import CarListing from './pages/CarListing'
import CarDetail from './pages/CarDetail'
import DealerDirectory from './pages/DealerDirectory'
import DealerProfile from './pages/DealerProfile'
import CarLoan from './pages/CarLoan'
import SellCar from './pages/SellCar'
import CompareCars from './pages/CompareCars'
import Contact from './pages/Contact'
import About from './pages/About'
import DealerLogin from './pages/DealerLogin'
import SellerLogin from './pages/SellerLogin'
import DealerDashboard from './pages/DealerDashboard'
import AdminDashboard from './pages/AdminDashboard'
import Pricing from './pages/Pricing'
import Login from './pages/Login'
import Terms from './pages/Terms'
import Privacy from './pages/Privacy'
import DisclaimerPage from './pages/DisclaimerPage'
import FAQ from './pages/FAQ'
import Cookies from './pages/Cookies'
import Refund from './pages/Refund'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <ToastProvider>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cars" element={<CarListing />} />
        <Route path="/car/:id" element={<CarDetail />} />
        <Route path="/buy-used-car-details/:slug" element={<CarDetail />} />
        <Route path="/dealers" element={<DealerDirectory />} />
        <Route path="/dealer/:city/:slug" element={<DealerProfile />} />
        <Route path="/dealer/:id" element={<DealerProfile />} /> {/* Legacy ID route - auto-redirects */}
        <Route path="/car-loan" element={<CarLoan />} />
        <Route path="/sell-car" element={<SellCar />} />
        <Route path="/compare" element={<CompareCars />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
        <Route path="/dealer-login" element={<DealerLogin />} />
        <Route path="/seller-login" element={<SellerLogin />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/dealer-dashboard/*" element={<DealerDashboard />} />
        <Route path="/admin/*" element={<AdminDashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/disclaimer" element={<DisclaimerPage />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/cookies" element={<Cookies />} />
        <Route path="/refund" element={<Refund />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <MobileBottomNav />
      <FloatingActionButton />
    </ToastProvider>
  )
}
