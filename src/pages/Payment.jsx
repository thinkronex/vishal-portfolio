
import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import "./Payment.css";

function Payment() {
  const [searchParams] = useSearchParams();
  const packageName = searchParams.get("package") || "Selected Coaching Package";
  const packagePrices = {
  "Workout Only Plan - ₹999": 999,
  "Workout & Nutritional Guidance - ₹1,499": 1499,
  "Personal Coaching - ₹2,499": 2499,
  "VIP 1-on-1 Live - ₹3,499": 3499,
  "1 Month - ₹5,999": 5999,
  "3 Months - ₹14,999": 14999,
  "6 Months - ₹30,999": 30999,
};

const totalAmount = packagePrices[packageName] || 0;
  const customerName = searchParams.get("name") || "";
const customerPhone = searchParams.get("phone") || "";
const customerEmail = searchParams.get("email") || "";
const customerAge = searchParams.get("age") || "";
const customerGender = searchParams.get("gender") || "";
const coachingType = searchParams.get("type") || "";
  const [utr, setUtr] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!utr.trim()) {
      return;
    }

    setSubmitted(true);
  };

  return (
    <main className="payment-page">
      <nav className="payment-nav">
        <Link to="/" className="payment-brand">
          VISHAL<span>.</span>
        </Link>

        <Link to="/register" className="payment-back">
          <ArrowLeft size={17} /> Back
        </Link>
      </nav>

      <section className="payment-container">
        <div className="payment-heading">
          <span className="payment-eyebrow">ALMOST THERE</span>
          <h1>Complete your <span>payment.</span></h1>
          <p>One step closer to achieving your fitness goals.</p>
        </div>

        {submitted ? (
          <div className="payment-success">
            <CheckCircle2 size={55} />
            <h2>Payment details received!</h2>
            <p>
              Your payment reference has been recorded in this demo.
              Vishal will need to verify your payment before confirming
              your registration.
            </p>
            <span>Payment status: Pending verification</span>
            <Link to="/">Back to website <ArrowRight size={17} /></Link>
          </div>
        ) : (
          <div className="payment-layout">
            <div className="payment-details">
              <div className="payment-section-title">
                <span>01</span>
                <div>
                  <h2>Payment details</h2>
                  <p>Review your selected coaching package.</p>
                </div>
              </div>


<div className="payment-package">
  <span>SELECTED PACKAGE</span>
  <h3>{packageName}</h3>
  <p>{coachingType}</p>

  <div className="customer-summary">
    <h4>Registration details</h4>
    <p><strong>Name:</strong> {customerName}</p>
    <p><strong>Phone:</strong> {customerPhone}</p>
    <p><strong>Email:</strong> {customerEmail || "Not provided"}</p>
    <p><strong>Age:</strong> {customerAge || "Not provided"}</p>
    <p><strong>Gender:</strong> {customerGender || "Not provided"}</p>
  </div>
</div>

<div className="payment-order-summary">
  <span>ORDER SUMMARY</span>

  <div className="order-price-row">
    <p>{packageName}</p>
    <strong>₹{totalAmount.toLocaleString("en-IN")}</strong>
  </div>

  <div className="order-total">
    <strong>Total amount</strong>
    <h3>₹{totalAmount.toLocaleString("en-IN")}</h3>
  </div>
</div>
  <div className="payment-section-title">
                <span>02</span>
                <div>
                  <h2>Pay using UPI</h2>
                  <p>Scan the QR code or use the UPI ID.</p>
                </div>
              </div>

             
<div className="upi-payment-card">
  <div className="upi-card-heading">
    <CreditCard size={25} />
    <div>
      <h3>Pay using UPI</h3>
      <p>Secure and convenient payment</p>
    </div>
  </div>

  <div className="upi-qr-box">
    <div className="qr-placeholder">
      <CreditCard size={38} />
      <span>QR CODE</span>
    </div>
    <p>Vishal's official payment QR code will appear here.</p>
  </div>

  <div className="upi-id-box">
    <div>
      <span>VISHAL'S UPI ID</span>
      <strong>UPI ID coming soon</strong>
    </div>
    <span className="upi-copy-label">Copy coming soon</span>
  </div>

  <div className="upi-instructions">
    <h4>How to pay</h4>
    <p>01. Open your preferred UPI app.</p>
    <p>02. Scan the QR code or enter the UPI ID.</p>
    <p>03. Pay the exact amount shown in your order summary.</p>
    <p>04. Save your transaction reference number.</p>
  </div>
</div>
</div>


            <form className="utr-form" onSubmit={handleSubmit}>
              <ShieldCheck size={27} />
              <h2>Payment confirmation</h2>
              <p>
                After completing your UPI payment, enter your
                transaction reference number below.
              </p>

              <label htmlFor="utr">UPI transaction reference (UTR)</label>
              <input
                id="utr"
                type="text"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                placeholder="Enter your UTR number"
                required
              />

              <button type="submit">
                Submit payment details <ArrowRight size={17} />
              </button>

              <small>
                Your registration will remain pending until Vishal
                manually verifies the payment.
              </small>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}

export default Payment;
