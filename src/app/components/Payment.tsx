import { useState, useEffect } from "react";
import { ArrowLeft, CheckCircle, Loader2, Shield, Wallet as WalletIcon, CreditCard } from "lucide-react";
import { paymentAPI, walletAPI } from "@/services/api";

interface PaymentProps {
  bookingData: any;
  onPaymentComplete: () => void;
  onBack: () => void;
}

export function Payment({ bookingData, onPaymentComplete, onBack }: PaymentProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [walletBalance, setWalletBalance] = useState(0);
  const [fetchingWallet, setFetchingWallet] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState<"nidhi" | "wallet">("nidhi");

  const totalAmount = (bookingData.selectedSeats?.length || 0) * (bookingData.bus?.price || 0);

  useEffect(() => {
    fetchWallet();
  }, []);

  const fetchWallet = async () => {
    try {
      const response = await walletAPI.get();
      if (response.data.success) {
        setWalletBalance(response.data.balance);
      }
    } catch (err) {
      console.error("Failed to fetch wallet");
    } finally {
      setFetchingWallet(false);
    }
  };

  const handlePayWithNidhi = async () => {
    try {
      setLoading(true);
      setError("");

      if (!bookingData.bus?._id || !bookingData.selectedSeats?.length || !bookingData.passengers?.length) {
        setError("Missing booking information. Please go back and try again.");
        setLoading(false);
        return;
      }

      const mappedPassengers = bookingData.passengers.map((p: any, index: number) => {
        const seat = bookingData.selectedSeats[index] || bookingData.selectedSeats[0];
        const seatNumber = typeof seat === "object" ? (seat.id || seat.number?.toString() || "Unknown") : seat;
        return {
          name: p.name,
          age: parseInt(p.age),
          gender: p.gender.charAt(0).toUpperCase() + p.gender.slice(1).toLowerCase(),
          seatNumber,
        };
      });

      const payload = {
        bus: bookingData.bus._id,
        journeyDate: bookingData.date,
        from: bookingData.from,
        to: bookingData.to,
        passengers: mappedPassengers,
        contactInfo: {
          mobile: bookingData.contactInfo.mobile || bookingData.contactInfo.phone,
          email: bookingData.contactInfo.email || "",
        },
        boardingPoint: {
          location: bookingData.boardingPoint,
          time: bookingData.bus.boardingPoints?.find((p: any) => p.location === bookingData.boardingPoint)?.time || "",
        },
        droppingPoint: {
          location: bookingData.droppingPoint,
          time: bookingData.bus.droppingPoints?.find((p: any) => p.location === bookingData.droppingPoint)?.time || "",
        },
        totalAmount,
      };

      const response = await paymentAPI.createOrder(payload);

      if (response.data.success && response.data.checkoutUrl) {
        localStorage.setItem("pendingBookingId", response.data.bookingId);
        localStorage.setItem("pendingNidhiOrderId", response.data.nidhiOrderId);
        window.location.href = response.data.checkoutUrl;
      } else {
        setError("Failed to create payment order. Please try again.");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to initiate payment.");
    } finally {
      setLoading(false);
    }
  };

  const handlePayWithWallet = async () => {
    try {
      setLoading(true);
      setError("");

      if (walletBalance < totalAmount) {
        setError(`Insufficient balance. You have ₹${walletBalance} but need ₹${totalAmount}. Please add money to your wallet.`);
        setLoading(false);
        return;
      }

      if (!bookingData.bus?._id || !bookingData.selectedSeats?.length || !bookingData.passengers?.length) {
        setError("Missing booking information. Please go back and try again.");
        setLoading(false);
        return;
      }

      const mappedPassengers = bookingData.passengers.map((p: any, index: number) => {
        const seat = bookingData.selectedSeats[index] || bookingData.selectedSeats[0];
        const seatNumber = typeof seat === "object" ? (seat.id || seat.number?.toString() || "Unknown") : seat;
        return {
          name: p.name,
          age: parseInt(p.age),
          gender: p.gender.charAt(0).toUpperCase() + p.gender.slice(1).toLowerCase(),
          seatNumber,
        };
      });

      const payload = {
        bus: bookingData.bus._id,
        journeyDate: bookingData.date,
        from: bookingData.from,
        to: bookingData.to,
        passengers: mappedPassengers,
        contactInfo: {
          mobile: bookingData.contactInfo.mobile || bookingData.contactInfo.phone,
          email: bookingData.contactInfo.email || "",
        },
        boardingPoint: {
          location: bookingData.boardingPoint,
          time: bookingData.bus.boardingPoints?.find((p: any) => p.location === bookingData.boardingPoint)?.time || "",
        },
        droppingPoint: {
          location: bookingData.droppingPoint,
          time: bookingData.bus.droppingPoints?.find((p: any) => p.location === bookingData.droppingPoint)?.time || "",
        },
        totalAmount,
      };

      // Create booking first
      const bookingResponse = await paymentAPI.createOrder(payload);
      
      if (!bookingResponse.data.success) {
        setError("Failed to create booking.");
        setLoading(false);
        return;
      }

      const bookingId = bookingResponse.data.bookingId;

      // Pay with wallet
      const walletResponse = await walletAPI.pay(bookingId);

      if (walletResponse.data.success) {
        localStorage.setItem("lastBooking", JSON.stringify(walletResponse.data.booking));
        onPaymentComplete();
      } else {
        setError(walletResponse.data.message || "Wallet payment failed");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Wallet payment failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-primary mb-6">
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold mb-6">Choose Payment Method</h2>

              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {/* KMH Wallet Option */}
              <div
                onClick={() => setSelectedMethod("wallet")}
                className={`border-2 rounded-lg p-6 mb-4 cursor-pointer transition ${
                  selectedMethod === "wallet" ? "border-primary bg-primary/5" : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <WalletIcon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-primary">KMH Wallet</h3>
                    <p className="text-sm text-gray-600">Pay using your wallet balance</p>
                  </div>
                  {!fetchingWallet && (
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Available Balance</p>
                      <p className={`text-xl font-bold ${walletBalance >= totalAmount ? "text-green-600" : "text-red-600"}`}>
                        ₹{walletBalance}
                      </p>
                    </div>
                  )}
                </div>
                {walletBalance < totalAmount && (
                  <p className="text-sm text-orange-600 bg-orange-50 p-2 rounded">
                    Insufficient balance. Add ₹{totalAmount - walletBalance} more to use wallet.
                  </p>
                )}
              </div>

              {/* NIDHI Gateway Option */}
              <div
                onClick={() => setSelectedMethod("nidhi")}
                className={`border-2 rounded-lg p-6 cursor-pointer transition ${
                  selectedMethod === "nidhi" ? "border-primary bg-primary/5" : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-primary">NIDHI Payment Gateway</h3>
                    <p className="text-sm text-gray-600">Pay securely using NIDHI Wallet</p>
                  </div>
                </div>

                {selectedMethod === "nidhi" && (
                  <div className="bg-white rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">Redirects to NIDHI for secure payment</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-4">
              <h3 className="text-xl font-bold mb-4">Booking Summary</h3>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Bus</span>
                  <span className="font-medium">{bookingData.bus?.busName || "N/A"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Route</span>
                  <span className="font-medium">{bookingData.from} → {bookingData.to}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Date</span>
                  <span className="font-medium">{bookingData.date}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Seats</span>
                  <span className="font-medium">
                    {bookingData.selectedSeats?.map((s: any) => typeof s === "object" ? s.id : s).join(", ") || "None"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Passengers</span>
                  <span className="font-medium">{bookingData.passengers?.length || 0}</span>
                </div>
              </div>

              <div className="border-t pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold">Total Amount</span>
                  <span className="text-2xl font-bold text-primary">₹{totalAmount}</span>
                </div>
              </div>

              <button
                onClick={selectedMethod === "wallet" ? handlePayWithWallet : handlePayWithNidhi}
                disabled={loading || (selectedMethod === "wallet" && walletBalance < totalAmount)}
                className="w-full bg-primary hover:bg-primary/90 disabled:bg-gray-400 text-white py-3 rounded-lg font-medium transition flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    {selectedMethod === "wallet" ? `Pay ₹${totalAmount} with Wallet` : `Pay ₹${totalAmount} with NIDHI`}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
