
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
  const [copied, setCopied] = useState(false);
  const [upiCopied, setUpiCopied] = useState(false);

const copyUpiId = async () => {
  try {
    await navigator.clipboard.writeText("7899002941@ybl");
    setUpiCopied(true);
    setTimeout(() => setUpiCopied(false), 2000);
  } catch {
    alert("Unable to copy UPI ID. Please copy it manually.");
  }
};
  const [registrationId] = useState(
  () => `VSH-${Date.now().toString().slice(-8)}`
);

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
          <ArrowLeft size={17} /> Back to Registration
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
  <div className="success-icon">
    <CheckCircle2 size={55} />
  </div>

  <span className="success-eyebrow">REGISTRATION UPDATE</span>

  <h2>You're one step closer!</h2>

  <p>
    Your payment reference has been entered successfully.
    Vishal will manually verify your transaction before
    confirming your coaching registration.
  </p>

  <div className="success-order-card">
    <div className="success-reference">
  <span>REGISTRATION REFERENCE</span>
  <div className="reference-copy-row">
  <strong>{registrationId}</strong>
 <button
  type="button"
  onClick={copyRegistrationId}
>
  {copied ? "Copied!" : "Copy ID"}
</button>
</div>
</div>
    <div>
      <span>SELECTED PACKAGE</span>
      <strong>{packageName}</strong>
    </div>

    <div>
      <span>AMOUNT</span>
      <strong>₹{totalAmount.toLocaleString("en-IN")}</strong>
    </div>

   <div className="success-utr-row">
  <div>
    <span>TRANSACTION REFERENCE</span>
    <strong>{utr}</strong>
  </div>

  <button
    type="button"
    onClick={async () => {
      try {
        await navigator.clipboard.writeText(utr);
        alert("UTR copied successfully!");
      } catch {
        alert("Unable to copy UTR.");
      }
    }}
  >
    Copy UTR
  </button>
</div>
  </div>

  <div className="success-pending">
    <span className="pending-dot"></span>
    <div>
      <strong className="payment-status-badge">
  Pending verification
</strong>
      <p>Awaiting manual payment confirmation from Vishal.</p>
    </div>
  </div>
  <a
 href={`https://wa.me/917899002941?text=${encodeURIComponent(
  `Hello Vishal! I have submitted my coaching registration.

Registration ID: ${registrationId}
Name: ${customerName}
Package: ${packageName}
Amount: ₹${totalAmount}
UTR: ${utr}

Please verify my payment and confirm my registration. Thank you!`
)}`}
  target="_blank"
  rel="noreferrer"
  className="success-whatsapp"
>
  <i className="fa-brands fa-whatsapp"></i>
  Contact Vishal on WhatsApp
</a>

  <Link to="/" className="success-home-link">
    Back to website <ArrowRight size={17} />
  </Link>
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
  <div className="upi-qr-image">
    <img
      src="/vishal-upi-qr.png"
      alt="Vishal's official UPI payment QR code"
    />
  </div>

  <p>Scan this QR code using any UPI payment app.</p>
</div>

  <div className="upi-id-box">
  <div>
    <span>VISHAL'S UPI ID</span>
    <strong>7899002941@ybl</strong>
  </div>

  <button
    type="button"
    className="upi-copy-label"
    onClick={copyUpiId}
  >
    {upiCopied ? "Copied!" : "Copy UPI ID"}
  </button>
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
  Once you've completed your UPI payment, enter the
  transaction reference number (UTR) to submit your
  payment details for verification.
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
  <ShieldCheck size={14} />
  Submitting your UTR does not confirm payment.
  Vishal will manually verify the transaction before
  approving your registration.
</small>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}

export default Payment;
