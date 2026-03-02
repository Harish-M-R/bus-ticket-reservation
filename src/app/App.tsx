import { useState, useEffect } from "react";
import { UserLogin } from "./components/UserLogin";
import { OTPVerification } from "./components/OTPVerification";
import { UserProfileSetup } from "./components/UserProfileSetup";
import { AdminLogin } from "./components/AdminLogin";
import { UserHome } from "./components/UserHome";
import { AdminDashboard } from "./components/AdminDashboard";
import { SearchResults } from "./components/SearchResults";
import { SeatSelection } from "./components/SeatSelection";
import { PassengerInfo } from "./components/PassengerInfo";
import { Payment } from "./components/Payment";
import { Confirmation } from "./components/Confirmation";
import { CancelTicket } from "./components/CancelTicket";
import { MyBookings } from "./components/MyBookings";
import { MyAccount } from "./components/MyAccount";
import { MyWallet } from "./components/MyWallet";
import { isAuthenticated, isAdminAuthenticated, logout, getCurrentUser } from "../utils/auth";
import { paymentAPI } from "../services/api";

type Page =
  | "user-login" | "otp-verify" | "profile-setup" | "admin-login"
  | "user-home" | "admin-dashboard" | "search-results" | "seat-selection"
  | "passenger-info" | "payment" | "confirmation"
  | "my-bookings" | "my-account" | "my-wallet" | "cancel-ticket";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("user-login");
  const [userMobile, setUserMobile] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [searchParams, setSearchParams] = useState({ from: "", to: "", date: "" });
  const [selectedBus, setSelectedBus] = useState<any>(null);
  const [bookingData, setBookingData] = useState<any>({});
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  useEffect(() => {
    const handleCallbacks = async () => {
      const params = new URLSearchParams(window.location.search);
      const isPaymentCallback = params.get("payment_callback") === "true";

      // Handle payment callback (works for both booking AND wallet topup)
      if (isPaymentCallback) {
        window.history.replaceState({}, "", "/");
        const bookingId = params.get("bookingId");
        const paymentId = params.get("payment_id");
        const orderId = params.get("orderId");
        const status = params.get("status") || "success";

        if (!bookingId) {
          checkAuth();
          return;
        }

        try {
          setVerifyingPayment(true);
          const response = await paymentAPI.verify({ bookingId, paymentId, orderId, status });

          if (response.data.success) {
            const booking = response.data.booking;
            
            // Check if this is a wallet topup
            if (booking.from === "Wallet" && booking.to === "Topup") {
              // Topup success - go to wallet
              setCurrentPage("my-wallet");
            } else {
              // Regular booking - go to confirmation
              localStorage.setItem("lastBooking", JSON.stringify(booking));
              setBookingData(booking);
              setCurrentPage("confirmation");
            }
          } else {
            checkAuth();
          }
        } catch (err) {
          console.error("Payment verification failed:", err);
          checkAuth();
        } finally {
          setVerifyingPayment(false);
        }
        return;
      }

      // No callback, normal auth check
      checkAuth();
    };

    handleCallbacks();
    window.addEventListener("popstate", checkAuth);
    return () => window.removeEventListener("popstate", checkAuth);
  }, []);

  const checkAuth = () => {
    const urlPath = window.location.pathname;
    const hash = window.location.hash;
    if (urlPath === "/admin" || hash === "#/admin") {
      if (isAdminAuthenticated()) { setCurrentPage("admin-dashboard"); setIsAdmin(true); }
      else { setCurrentPage("admin-login"); setIsAdmin(true); }
    } else {
      if (isAuthenticated()) {
        const user = getCurrentUser();
        if (!user?.name) { setCurrentPage("profile-setup"); setUserMobile(user?.mobile || ""); }
        else setCurrentPage("user-home");
      } else {
        setCurrentPage("user-login");
      }
    }
  };

  useEffect(() => {
    const protectedPages: Page[] = ["user-home", "search-results", "seat-selection", "passenger-info", "payment", "confirmation", "my-bookings", "my-account", "my-wallet", "cancel-ticket"];
    if (protectedPages.includes(currentPage) && !isAuthenticated()) setCurrentPage("user-login");
    if (currentPage === "admin-dashboard" && !isAdminAuthenticated()) setCurrentPage("admin-login");
  }, [currentPage]);

  const handleSendOTP = (mobile: string) => { setUserMobile(mobile); setCurrentPage("otp-verify"); };
  const handleOTPVerified = () => { const user = getCurrentUser(); if (!user?.name) setCurrentPage("profile-setup"); else setCurrentPage("user-home"); };
  const handleUserLogin = () => { const user = getCurrentUser(); if (!user?.name) setCurrentPage("profile-setup"); else setCurrentPage("user-home"); };
  const handleProfileComplete = () => setCurrentPage("user-home");
  const handleAdminLogin = () => setCurrentPage("admin-dashboard");
  const handleLogout = () => {
    logout();
    if (isAdmin) { setCurrentPage("admin-login"); setIsAdmin(false); }
    else { setCurrentPage("user-login"); setUserMobile(""); setBookingData({}); }
  };
  const handleSearch = (from: string, to: string, date: string) => {
    if (!isAuthenticated()) { setCurrentPage("user-login"); return; }
    setSearchParams({ from, to, date });
    setCurrentPage("search-results");
  };
  const handleSelectBus = (bus: any) => {
    if (!isAuthenticated()) { setCurrentPage("user-login"); return; }
    setSelectedBus(bus);
    setBookingData({ bus, from: searchParams.from, to: searchParams.to, date: searchParams.date });
    setCurrentPage("seat-selection");
  };
  const handleContinueFromSeats = (seatData: any) => {
    setBookingData((prev: any) => ({ ...prev, selectedSeats: seatData.selectedSeats, boardingPoint: seatData.boardingPoint, droppingPoint: seatData.droppingPoint }));
    setCurrentPage("passenger-info");
  };
  const handleContinueFromPassenger = (passengerData: any) => {
    setBookingData((prev: any) => ({ ...prev, passengers: passengerData.passengers, contactInfo: passengerData.contactInfo }));
    setCurrentPage("payment");
  };
  const handleGoToAdminLogin = () => { setCurrentPage("admin-login"); setIsAdmin(true); window.history.pushState({}, "", "/admin"); };
  const handleGoToUserLogin = () => { setCurrentPage("user-login"); setIsAdmin(false); window.history.pushState({}, "", "/"); };

  // Show loading spinner while verifying payment
  if (verifyingPayment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 to-teal-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl font-semibold text-gray-700">Verifying your payment...</p>
          <p className="text-gray-500 mt-2">Please wait, do not close this page</p>
        </div>
      </div>
    );
  }

  return (
    <div className="size-full">
      {currentPage === "user-login" && <UserLogin onLogin={handleUserLogin} onSendOTP={handleSendOTP} onGoToAdmin={handleGoToAdminLogin} />}
      {currentPage === "otp-verify" && <OTPVerification mobile={userMobile} onVerify={handleOTPVerified} onBack={() => setCurrentPage("user-login")} />}
      {currentPage === "profile-setup" && <UserProfileSetup mobile={userMobile} onComplete={handleProfileComplete} />}
      {currentPage === "admin-login" && <AdminLogin onLogin={handleAdminLogin} onGoToUserLogin={handleGoToUserLogin} />}
      {currentPage === "user-home" && (
        <UserHome
          onLogout={handleLogout}
          onSearch={handleSearch}
          onMyBookings={() => setCurrentPage("my-bookings")}
          onMyAccount={() => setCurrentPage("my-account")}
          onMyWallet={() => setCurrentPage("my-wallet")}
        />
      )}
      {currentPage === "admin-dashboard" && <AdminDashboard onLogout={handleLogout} />}
      {currentPage === "search-results" && <SearchResults from={searchParams.from} to={searchParams.to} date={searchParams.date} onSelectBus={handleSelectBus} onBack={() => setCurrentPage("user-home")} />}
      {currentPage === "seat-selection" && <SeatSelection bus={selectedBus} from={searchParams.from} to={searchParams.to} date={searchParams.date} onContinue={handleContinueFromSeats} onBack={() => setCurrentPage("search-results")} />}
      {currentPage === "passenger-info" && <PassengerInfo bookingData={bookingData} onContinue={handleContinueFromPassenger} onBack={() => setCurrentPage("seat-selection")} />}
      {currentPage === "payment" && <Payment bookingData={bookingData} onPaymentComplete={() => setCurrentPage("confirmation")} onBack={() => setCurrentPage("passenger-info")} />}
      {currentPage === "confirmation" && <Confirmation bookingData={bookingData} onGoHome={() => { setBookingData({}); setCurrentPage("user-home"); }} />}
      {currentPage === "cancel-ticket" && <CancelTicket onBack={() => setCurrentPage("user-home")} />}
      {currentPage === "my-bookings" && <MyBookings onBack={() => setCurrentPage("user-home")} />}
      {currentPage === "my-account" && <MyAccount onBack={() => setCurrentPage("user-home")} />}
      {currentPage === "my-wallet" && <MyWallet onBack={() => setCurrentPage("user-home")} />}
    </div>
  );
}
