
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Dumbbell,
  CheckCircle2,
  CreditCard,
} from "lucide-react";
import "./Registration.css";

function Registration() {
  const [searchParams] = useSearchParams();

  const initialType =
    searchParams.get("type") === "gym"
      ? "In-Gym Personal Training"
      : "Online Coaching";

  const initialPackage = searchParams.get("package") || "";

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    age: "",
    gender: "",
    packageType: initialType,
    packageName: initialPackage,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const packagePrices = {
    "Workout Only Plan - ₹999": 999,
    "Workout & Nutritional Guidance - ₹1,499": 1499,
    "Personal Coaching - ₹2,499": 2499,
    "VIP 1-on-1 Live - ₹3,499": 3499,
    "1 Month - ₹5,999": 5999,
    "3 Months - ₹14,999": 14999,
    "6 Months - ₹30,999": 30999,
  };

  const selectedPrice = packagePrices[form.packageName] || 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.packageName) {
      alert("Please select a coaching package.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        "https://vishal-backend-ypnc.onrender.com/api/clients/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            age: Number(form.age),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Registration failed. Please try again."
        );
      }

      const params = new URLSearchParams({
        package: form.packageName,
        name: form.fullName,
        phone: form.phone,
        email: form.email,
        age: form.age,
        gender: form.gender,
        type: form.packageType,
      });

      alert("Registration submitted successfully! Continue to payment.");

      window.location.href = "/payment?" + params.toString();
    } catch (error) {
      console.error("Registration error:", error);
      alert("Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="registration-page">
      <nav className="registration-nav">
        <a href="/" className="registration-brand">
          VISHAL<span>.</span>
        </a>

        <a href="/" className="back-home">
          <ArrowLeft size={17} />
          Back to website
        </a>
      </nav>

      <section className="registration-container">
        <div className="registration-heading">
          <span className="registration-eyebrow">
            YOUR FITNESS JOURNEY STARTS HERE
          </span>

          <h1>
            Let's get you <span>started.</span>
          </h1>

          <p>
            Take the first step towards a stronger, healthier and more
            confident you.
          </p>
        </div>

        <div className="registration-layout">
          <form className="registration-form" onSubmit={handleSubmit}>
            <div className="form-section-heading">
              <span>01</span>
              <div>
                <h2>Personal information</h2>
                <p>Tell us a little about yourself.</p>
              </div>
            </div>

            <div className="registration-fields">
              <label>
                Full name
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </label>

              <label>
                Phone number
                <input
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  required
                />
              </label>

              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />
              </label>

              <div className="registration-field-row">
                <label>
                  Age
                  <input
                    name="age"
                    type="number"
                    min="16"
                    value={form.age}
                    onChange={handleChange}
                    placeholder="Your age"
                    required
                  />
                </label>

                <label>
                  Gender
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="form-section-heading package-heading">
              <span>02</span>
              <div>
                <h2>Choose your coaching</h2>
                <p>Select the service you want to begin with.</p>
              </div>
            </div>

            <div className="registration-fields">
              <label>
                Coaching type
                <select
                  name="packageType"
                  value={form.packageType}
                  onChange={(e) => {
                    setForm({
                      ...form,
                      packageType: e.target.value,
                      packageName: "",
                    });
                  }}
                >
                  <option>Online Coaching</option>
                  <option>In-Gym Personal Training</option>
                </select>
              </label>

              <label>
                Select package
                <select
                  name="packageName"
                  value={form.packageName}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose a package</option>

                  {form.packageType === "Online Coaching" ? (
                    <>
                      <option value="Workout Only Plan - ₹999">
                        Workout Only Plan — ₹999
                      </option>

                      <option value="Workout & Nutritional Guidance - ₹1,499">
                        Workout & Nutritional Guidance — ₹1,499
                      </option>

                      <option value="Personal Coaching - ₹2,499">
                        Personal Coaching — ₹2,499
                      </option>

                      <option value="VIP 1-on-1 Live - ₹3,499">
                        VIP 1-on-1 Live — ₹3,499
                      </option>
                    </>
                  ) : (
                    <>
                      <option value="1 Month - ₹5,999">
                        1 Month — ₹5,999
                      </option>

                      <option value="3 Months - ₹14,999">
                        3 Months — ₹14,999
                      </option>

                      <option value="6 Months - ₹30,999">
                        6 Months — ₹30,999
                      </option>
                    </>
                  )}
                </select>
              </label>
            </div>

            <div className="registration-price-summary">
              <div className="price-summary-icon">
                <CreditCard size={22} />
              </div>

              <div className="price-summary-details">
                <span>YOUR SELECTED PACKAGE</span>
                <h3>
                  {form.packageName || "No package selected"}
                </h3>
                <p>{form.packageType}</p>
              </div>

              <div className="price-summary-amount">
                <span>PACKAGE FEE</span>
                <strong>
                  {selectedPrice > 0
                    ? "₹" + selectedPrice.toLocaleString("en-IN")
                    : "—"}
                </strong>
              </div>
            </div>

            <button
              type="submit"
              className="registration-submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Submitting registration..."
                : "Continue to payment"}

              {!isSubmitting && <ArrowRight size={18} />}
            </button>

            <div className="registration-trust">
              <div>
                <CheckCircle2 size={17} />
                <span>Private registration details</span>
              </div>

              <div>
                <CheckCircle2 size={17} />
                <span>Personal review by Vishal</span>
              </div>

              <div>
                <CheckCircle2 size={17} />
                <span>Manual payment verification</span>
              </div>
            </div>

            <p className="registration-disclaimer">
              Your registration is not confirmed until Vishal approves it.
            </p>
          </form>

          <aside className="registration-summary">
            <div className="summary-icon">
              <Dumbbell size={25} />
            </div>

            <span className="summary-label">YOUR NEXT CHAPTER</span>

            <h2>Invest in yourself.</h2>

            <p>
              Personalised guidance, structured training and consistent
              support to help you become stronger.
            </p>

            <div className="summary-divider" />

            <div className="summary-benefit">
              <CheckCircle2 size={18} />
              Personalised coaching
            </div>

            <div className="summary-benefit">
              <CheckCircle2 size={18} />
              Professional guidance
            </div>

            <div className="summary-benefit">
              <CheckCircle2 size={18} />
              Progress-focused approach
            </div>

            <div className="summary-bottom">
              <span>COACHED BY</span>
              <strong>Vishal — Personal Trainer</strong>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

export default Registration;
