import { FormEvent, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Flame,
  HeartHandshake,
  Landmark,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  Upload,
  Utensils,
  X,
} from "lucide-react";

import { TEMPLE_IMAGES } from "../data/templeData";
import { SacredImage } from "../components/SacredImage";

interface DonationPageProps {
  // Kept optional for compatibility with the existing page router.
  onSubmitDonation?: (...args: any[]) => any;
}

const API_URL = (import.meta.env.VITE_API_URL).replace(/\/$/, "");

const HERO_COVER_IMAGE = "/assets/cover1.jpg";

type DonationType =
  | "ANNADHANAM"
  | "NITHYA_POOJA"
  | "TEMPLE_MAINTENANCE"
  | "THIRU_UTHSAVAM";

interface DonationConfirmation {
  donorName: string;
  amount: number;
  purpose: string;
}

const DONATION_PURPOSES: Array<{
  value: DonationType;
  purpose: string;
  badge: string;
  badgeClass: string;
  icon: typeof Utensils;
  description: string;
}> = [
  {
    value: "ANNADHANAM",
    purpose: "Annadhanam Seva",
    badge: "Food Seva",
    badgeClass: "bg-secondary-container text-on-secondary-container",
    icon: Utensils,
    description:
      "Support Annadhanam conducted on every Pournami, every Saturday, and every day throughout the Mandala season. Offerings help provide meals and sanctified prasadam to devotees.",
  },
  {
    value: "NITHYA_POOJA",
    purpose: "Nithya Pooja & Ucha Kala Pooja",
    badge: "Daily Worship",
    badgeClass: "bg-surface-container text-secondary",
    icon: Flame,
    description:
      "Contribute towards Nithya Pooja, Ucha Kala Pooja, daily rituals, flowers, lamps, abhishekam materials and sanctified prasadam.",
  },
  {
    value: "TEMPLE_MAINTENANCE",
    purpose: "Temple Maintenance",
    badge: "Temple Seva",
    badgeClass: "bg-surface-container text-secondary",
    icon: Landmark,
    description:
      "Support the upkeep, cleanliness, utilities, repairs and ongoing maintenance of Sri Ayyappa Kshetram for the benefit of devotees.",
  },
  {
    value: "THIRU_UTHSAVAM",
    purpose: "Thiru Uthsavam",
    badge: "Festival Seva",
    badgeClass: "bg-surface-container text-secondary",
    icon: Flame,
    description:
      "Contribute towards temple festivals, Thiru Uthsavam arrangements, devotional rituals and related celebrations.",
  },
];

const inputClass =
  "w-full rounded-lg border border-outline-variant/80 bg-white px-3.5 py-2.5 text-sm text-on-surface outline-none transition placeholder:text-on-surface-variant/60 focus:border-secondary focus:ring-2 focus:ring-secondary-fixed-dim/30";

const labelClass =
  "block text-xs font-semibold uppercase tracking-wider text-primary";

export function DonationPage(_props: DonationPageProps = {}) {
  const [purpose, setPurpose] = useState<DonationType>("ANNADHANAM");
  const [amount, setAmount] = useState("");
  const [devoteeName, setDevoteeName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [paymentScreenshot, setPaymentScreenshot] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<DonationConfirmation | null>(
    null
  );

  const formRef = useRef<HTMLFormElement>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);

  const selectedPurpose = DONATION_PURPOSES.find(
    (item) => item.value === purpose
  );

  const handleSelectPurposeCard = (selectedPurpose: DonationType) => {
    setPurpose(selectedPurpose);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);

    if (!devoteeName.trim() || !phone.trim() || !email.trim()) {
      setErrorMsg("Please enter donor name, phone number and email address.");
      return;
    }
    if (!/^[+0-9\s()-]{7,20}$/.test(phone.trim())) {
      setErrorMsg("Please enter a valid phone number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount < 1) {
      setErrorMsg("Please enter a valid donation amount of at least ₹1.");
      return;
    }

    setErrorMsg("");
    setPaymentOpen(true);
  };

  const handlePaymentSubmit = async () => {
    setErrorMsg("");
    const cleanTransactionId = transactionId.trim();

    if (!cleanTransactionId && !paymentScreenshot) {
      setErrorMsg(
        "Please enter your UPI transaction ID or upload a payment screenshot."
      );
      return;
    }
    if (paymentScreenshot) {
      if (!paymentScreenshot.type.startsWith("image/")) {
        setErrorMsg("Please upload an image file.");
        return;
      }
      if (paymentScreenshot.size > 5 * 1024 * 1024) {
        setErrorMsg("Payment screenshot must be 5 MB or smaller.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("donorName", devoteeName.trim());
      formData.append("phoneNumber", phone.trim());
      formData.append("email", email.trim().toLowerCase());
      formData.append("donationType", purpose);
      formData.append("amount", String(Number(amount)));
      if (cleanTransactionId)
        formData.append("transactionId", cleanTransactionId);
      if (paymentScreenshot)
        formData.append("paymentScreenshot", paymentScreenshot);

      const response = await fetch(`${API_URL}/payments/donations/submit`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result?.success === false) {
        throw new Error(
          result?.error?.message ||
            result?.message ||
            "Unable to submit donation. Please try again."
        );
      }

      setConfirmation({
        donorName: devoteeName.trim(),
        amount: Number(amount),
        purpose: selectedPurpose?.purpose || purpose,
      });
      setPaymentOpen(false);
      setTransactionId("");
      setPaymentScreenshot(null);
      setAmount("");
      setDevoteeName("");
      setPhone("");
      setEmail("");
      window.setTimeout(() => {
        confirmationRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }, 50);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Donation submission failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="w-full overflow-x-clip bg-surface text-on-surface">
      {/* =====================================================
        1. HERO BANNER
      ===================================================== */}
      <section className="relative overflow-hidden bg-[#240B0A] pt-28 pb-14 text-white sm:pt-32 sm:pb-16">
        <img
          src={HERO_COVER_IMAGE}
          alt="Sri Ayyappa Kshetram illuminated sanctum and Dwajasthambam"
          className="absolute inset-0 h-full w-full object-cover object-[center_58%]"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#1E0807]/90 via-[#2D0D0B]/65 to-[#1E0807]/30" />

        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2.5 rounded-full bg-black/40 px-3.5 py-1.5 backdrop-blur-xs">
                <span className="h-px w-5 bg-secondary-fixed-dim" />
                <span className="font-label-md uppercase text-secondary-fixed-dim">
                  Sri Ayyappa Kshetram &bull; K.K. Nagar
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Donations &amp; Seva
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-white/85 sm:text-base">
                Your voluntary offering supports Annadhanam, Nithya Pooja, Ucha
                Kala Pooja and the regular maintenance of our temple.
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-3.5 rounded-xl border border-white/15 bg-black/45 px-5 py-4 text-white backdrop-blur-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-fixed-dim text-on-secondary-fixed">
                <HeartHandshake size={20} />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary-fixed-dim">
                  Temple Trust
                </p>
                <p className="text-sm font-semibold text-white">
                  100% Devotional Utilization
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
        02. DONATION PURPOSES
      ===================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-label-md uppercase text-secondary">
              01 &bull; Select Sacred Cause
            </p>
            <h2 className="font-headline-lg mt-2 text-primary">
              Donation Purposes
            </h2>
          </div>

          <p className="font-body-sm max-w-md text-on-surface-variant">
            Choose a dedicated fund below to pre-select your offering, or
            customize your contribution in the form.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DONATION_PURPOSES.map((item) => {
            const Icon = item.icon;
            const isSelected = purpose === item.value;

            return (
              <button
                key={item.purpose}
                type="button"
                onClick={() => handleSelectPurposeCard(item.value)}
                className={`group flex cursor-pointer flex-col justify-between rounded-xl border p-5 text-left transition-all sm:p-6 ${
                  isSelected
                    ? "border-primary-container bg-surface-container-low ring-1 ring-primary-container"
                    : "border-outline-variant/60 bg-surface-container-lowest hover:border-secondary-fixed-dim hover:shadow-sm"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
                        isSelected
                          ? "bg-primary-container text-white"
                          : "bg-surface-container text-primary-container group-hover:bg-primary-container group-hover:text-white"
                      }`}
                    >
                      <Icon size={20} strokeWidth={1.8} />
                    </div>

                    <span
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${item.badgeClass}`}
                    >
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="font-title-lg mt-5 text-primary">
                    {item.purpose}
                  </h3>

                  <p className="font-body-sm mt-2 text-on-surface-variant">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-outline-variant/50 pt-4 text-xs font-semibold uppercase tracking-wider text-secondary">
                  <span>{isSelected ? "Selected" : "Select Cause"}</span>
                  <ArrowRight
                    size={15}
                    className="text-primary-container transition-transform group-hover:translate-x-0.5"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* =====================================================
        03. OFFERING FORM & TEMPLE OFFICE DESK
      ===================================================== */}
      <section className="border-t border-outline-variant/50 bg-surface-container-lowest py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* LEFT: OFFERING FORM */}
            <div className="rounded-xl border border-outline-variant/60 bg-surface p-5 sm:p-8 lg:col-span-7">
              <div className="border-b border-outline-variant/50 pb-5">
                <p className="font-label-md uppercase text-secondary">
                  02 &bull; Devotee Offering Form
                </p>
                <h2 className="font-headline-md mt-2 text-primary">
                  Make a Sacred Contribution
                </h2>
              </div>

              <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="mt-6 space-y-5"
              >
                {/* Purpose Select */}
                <div>
                  <label className={labelClass} htmlFor="donation-purpose">
                    Donation Purpose
                  </label>
                  <div className="relative mt-1.5">
                    <select
                      id="donation-purpose"
                      name="purpose"
                      value={purpose}
                      onChange={(e) =>
                        setPurpose(e.target.value as DonationType)
                      }
                      required
                      className={`${inputClass} cursor-pointer appearance-none pr-10`}
                    >
                      {DONATION_PURPOSES.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.purpose}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-secondary"
                    />
                  </div>
                </div>

                {/* Devotee-selected donation amount */}
                <div>
                  <label className={labelClass} htmlFor="custom-amount">
                    Your Donation Amount (INR)
                  </label>
                  <div className="relative mt-2">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-on-surface-variant">
                      ₹
                    </span>
                    <input
                      id="custom-amount"
                      name="amount"
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="Enter any amount you wish to offer"
                      className={`${inputClass} pl-8 font-semibold tabular-nums`}
                    />
                  </div>
                  <p className="mt-2 text-xs text-on-surface-variant">
                    Enter an amount of your choice. No fixed or pre-selected
                    donation amount.
                  </p>
                </div>

                {/* Devotee Name & Phone */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass} htmlFor="donor-name">
                      Devotee Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="donor-name"
                      name="name"
                      type="text"
                      required
                      value={devoteeName}
                      onChange={(e) => setDevoteeName(e.target.value)}
                      placeholder="Full Name"
                      className={`${inputClass} mt-1.5`}
                    />
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="donor-phone">
                      Phone Number <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="donor-phone"
                      name="phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className={`${inputClass} mt-1.5 tabular-nums`}
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className={labelClass} htmlFor="donor-email">
                    Email Address{" "}
                    <span className="font-normal lowercase text-on-surface-variant">
                      (required)
                    </span>
                  </label>
                  <input
                    id="donor-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="devotee@example.com"
                    className={`${inputClass} mt-1.5`}
                  />
                </div>

                {/* Verification Note */}
                <div className="flex items-start gap-2.5 rounded-lg border border-outline-variant/50 bg-surface-container-low p-3.5 text-xs leading-5 text-on-surface-variant">
                  <ShieldCheck
                    size={16}
                    className="mt-0.5 shrink-0 text-secondary"
                  />
                  <p>
                    After entering your details, scan the temple QR code and
                    submit your UPI transaction ID or payment screenshot. Your
                    donation remains pending until verified by the temple
                    administrator.
                  </p>
                </div>

                {errorMsg && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary-container px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight size={16} />
                </button>
              </form>

              {/* Submission confirmation */}
              {confirmation && (
                <div
                  ref={confirmationRef}
                  className="mt-6 rounded-xl border border-secondary-fixed-dim bg-secondary-fixed/50 p-5"
                >
                  <div className="flex items-center gap-2.5 text-on-secondary-fixed">
                    <CheckCircle2 size={20} className="shrink-0" />
                    <h3 className="font-title-md">
                      Donation Submitted Successfully
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm leading-6 text-on-secondary-fixed-variant">
                    Thank you, <strong>{confirmation.donorName}</strong>. Your
                    offering of{" "}
                    <strong className="tabular-nums">
                      ₹{confirmation.amount.toLocaleString("en-IN")}
                    </strong>{" "}
                    towards <strong>&ldquo;{confirmation.purpose}&rdquo;</strong>{" "}
                    has been received.
                  </p>
                  <p className="mt-2 text-xs leading-5 text-on-secondary-fixed-variant">
                    Your donation is now pending verification. The temple will
                    email you after the administrator verifies your payment.
                  </p>
                </div>
              )}
            </div>

            {/* RIGHT: OFFICE DESK & BLESSING */}
            <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-outline-variant/60 bg-surface">
                <div className="aspect-[16/10] w-full overflow-hidden bg-surface-container">
                  <SacredImage
                    src={TEMPLE_IMAGES.donationAnnadhanam}
                    alt="Traditional brass Annadhanam vessels and banana leaf prasadam meal"
                    className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
                    fallbackTitle="Annadhanam Seva"
                  />
                </div>

                <div className="p-5 sm:p-6">
                  <h3 className="font-title-lg text-primary">
                    Temple Office &amp; Receipt Desk
                  </h3>
                  <p className="font-body-sm mt-2 text-on-surface-variant">
                    For in-person donations, enquiries and official receipts,
                    devotees may contact or visit the Temple Office during
                    darshan hours.
                  </p>

                  <div className="mt-5 space-y-3 border-t border-outline-variant/50 pt-4 text-xs text-on-surface sm:text-sm">
                    <div className="flex items-start gap-2.5">
                      <Clock3
                        size={16}
                        className="mt-0.5 shrink-0 text-secondary"
                      />
                      <span className="tabular-nums">
                        Morning: 7:00 AM – 10:00 AM &bull; Evening: 6:00 PM –
                        8:00 PM
                      </span>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <MapPin
                        size={16}
                        className="mt-0.5 shrink-0 text-secondary"
                      />
                      <span>
                        C.P.W.D. Quarters, Kamarajar Salai, K.K. Nagar, Chennai
                        – 600078
                      </span>
                    </div>

                    <a
                      href="tel:+917305447374"
                      className="inline-flex items-center gap-2.5 tabular-nums transition-colors hover:text-primary-container"
                    >
                      <Phone size={15} className="shrink-0 text-secondary" />
                      <span>+91 73054 47374</span>
                    </a>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-primary p-6 text-on-primary">
                <p className="font-label-md uppercase text-secondary-fixed-dim">
                  Swamiye Saranam Ayyappa
                </p>
                <p className="font-body-sm mt-2.5 text-white/85">
                  &ldquo;Annadhanam is the highest form of charity. May Lord
                  Ayyappa bless you and your family with peace, health, and
                  prosperity.&rdquo;
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {paymentOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="donation-payment-title"
        >
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 bg-primary px-5 py-5 text-white sm:px-7">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-secondary-fixed-dim">
                  Donation payment
                </p>
                <h2
                  id="donation-payment-title"
                  className="mt-2 text-xl font-extrabold sm:text-2xl"
                >
                  Complete Your Donation
                </h2>
                <p className="mt-1 text-xs text-white/75">
                  Scan the QR code and submit your payment proof.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPaymentOpen(false)}
                disabled={submitting}
                aria-label="Close payment window"
                className="cursor-pointer rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed"
              >
                <X size={21} />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-5 overflow-y-auto p-5 sm:p-7">
              <div className="rounded-xl border border-amber-200 bg-[#fffaf0] p-4 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-600">
                  Donation amount
                </p>
                <p className="mt-2 text-3xl font-black text-[#58131d]">
                  ₹{Number(amount || 0).toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  {selectedPurpose?.purpose}
                </p>
              </div>

              <div className="rounded-xl border border-stone-200 p-4">
                <h3 className="text-sm font-extrabold text-[#58131d]">
                  Scan QR code to pay
                </h3>
                <div className="mt-3 flex justify-center rounded-xl bg-white p-3">
                  <img
                    src="/assets/qr.jpg"
                    alt="Sri Ayyappa Kshetram UPI payment QR code"
                    className="h-auto max-h-72 w-full max-w-[280px] object-contain"
                  />
                </div>
                <p className="mt-2 text-center text-xs text-stone-500">
                  Pay the exact donation amount using any UPI app.
                </p>
              </div>

              <div>
                <label
                  htmlFor="donation-transaction-id"
                  className="text-sm font-bold text-[#58131d]"
                >
                  UPI Transaction ID / UTR{" "}
                  <span className="ml-2 text-xs font-medium text-stone-400">
                    (optional if screenshot uploaded)
                  </span>
                </label>
                <input
                  id="donation-transaction-id"
                  type="text"
                  value={transactionId}
                  onChange={(event) => setTransactionId(event.target.value)}
                  maxLength={100}
                  placeholder="Enter your UPI transaction ID"
                  className="mt-2 min-h-12 w-full rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
                />
              </div>

              <div>
                <label
                  htmlFor="donation-payment-screenshot"
                  className="text-sm font-bold text-[#58131d]"
                >
                  Payment Screenshot{" "}
                  <span className="ml-2 text-xs font-medium text-stone-400">
                    (optional if UTR entered)
                  </span>
                </label>
                <label
                  htmlFor="donation-payment-screenshot"
                  className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 px-4 py-5 text-center transition hover:border-amber-700 hover:bg-amber-50/50"
                >
                  <Upload size={22} className="text-[#681522]" />
                  <span className="mt-2 text-sm font-bold text-stone-700">
                    {paymentScreenshot
                      ? paymentScreenshot.name
                      : "Choose payment screenshot"}
                  </span>
                  <span className="mt-1 text-xs text-stone-500">
                    Image only · Maximum 5 MB
                  </span>
                </label>
                <input
                  id="donation-payment-screenshot"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) =>
                    setPaymentScreenshot(event.target.files?.[0] || null)
                  }
                />
                {paymentScreenshot && (
                  <button
                    type="button"
                    onClick={() => setPaymentScreenshot(null)}
                    className="mt-2 cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                  >
                    Remove selected screenshot
                  </button>
                )}
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{errorMsg}</p>
                </div>
              )}

              <div className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                Your donation will remain pending until the temple administrator
                verifies your payment. Submitting proof does not automatically
                confirm the donation.
              </div>

              <button
                type="button"
                onClick={() => void handlePaymentSubmit()}
                disabled={submitting}
                className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#681522] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#4e101a] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Submitting Donation...
                  </>
                ) : (
                  <>
                    Submit Donation <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}