import { FormEvent, useRef, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Flame,
  HeartHandshake,
  Landmark,
  MapPin,
  Phone,
  ShieldCheck,
  Utensils,
} from "lucide-react";

import type { DonationRecord } from "../data/templeData";
import { TEMPLE_IMAGES } from "../data/templeData";
import { SacredImage } from "../components/SacredImage";

interface DonationPageProps {
  onSubmitDonation: (
    donation: Omit<DonationRecord, "referenceId" | "createdAt">,
  ) => DonationRecord;
}

const DONATION_PURPOSES = [
  {
    purpose: "Annadhanam Fund",
    badge: "Most Popular",
    badgeClass: "bg-secondary-container text-on-secondary-container",
    icon: Utensils,
    description:
      "Support the sacred feeding of devotees and pilgrims with sanctified prasadam meals daily and during Mandala season.",
  },
  {
    purpose: "Nithya Pooja Endowment",
    badge: "Daily Seva",
    badgeClass: "bg-surface-container text-secondary",
    icon: Flame,
    description:
      "Contribute toward daily Usha Pooja, Uchikala Pooja, Athazha Pooja, oil lamps, flowers, and abhishekam items.",
  },
  {
    purpose: "Temple Maintenance & Development",
    badge: "Heritage",
    badgeClass: "bg-surface-container text-secondary",
    icon: Landmark,
    description:
      "Preserve the granite mandapam, traditional wooden roofing, sanctum upkeep, and devotee amenities at K.K. Nagar.",
  },
  {
    purpose: "Kodimaram & Festival Seva",
    badge: "Utsavam",
    badgeClass: "bg-tertiary-fixed text-on-tertiary-fixed",
    icon: CalendarDays,
    description:
      "Support annual Panguni Uthram, Makara Vilakku, Vishu Kani, and temple flagstaff (Kodimaram) ceremonies.",
  },
];

const QUICK_AMOUNTS = [501, 1001, 2501, 5001, 10001];

const inputClass =
  "w-full rounded-lg border border-outline-variant/80 bg-white px-3.5 py-2.5 text-sm text-on-surface outline-none transition placeholder:text-on-surface-variant/60 focus:border-secondary focus:ring-2 focus:ring-secondary-fixed-dim/30";

const labelClass =
  "block text-xs font-semibold uppercase tracking-wider text-primary";

export function DonationPage({ onSubmitDonation }: DonationPageProps) {
  const [purpose, setPurpose] = useState("Annadhanam Fund");
  const [amount, setAmount] = useState("1001");
  const [devoteeName, setDevoteeName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmation, setConfirmation] = useState<DonationRecord | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);

  const handleSelectPurposeCard = (selectedPurpose: string) => {
    setPurpose(selectedPurpose);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);

    if (!devoteeName.trim() || !phone.trim()) {
      setErrorMsg("Please enter both Devotee Name and Phone Number.");
      return;
    }

    if (!numericAmount || numericAmount < 101) {
      setErrorMsg("Please enter an offering amount of ₹101 or more.");
      return;
    }

    setErrorMsg("");
    const record = onSubmitDonation({
      purpose,
      amount: numericAmount,
      devoteeName: devoteeName.trim(),
      phone: phone.trim(),
      email: email.trim(),
    });

    setConfirmation(record);
    setDevoteeName("");
    setPhone("");
    setEmail("");

    setTimeout(() => {
      confirmationRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }, 50);
  };

  return (
    <main className="w-full overflow-x-clip bg-surface text-on-surface">
      {/* =====================================================
          01. HERO BANNER
      ===================================================== */}
      <section className="relative flex min-h-[380px] items-center bg-primary pt-28 pb-16 sm:min-h-[440px] sm:pt-32 sm:pb-20">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${TEMPLE_IMAGES.donationHero}')` }}
          aria-hidden="true"
        />

        {/* Left-only neutral scrim for crisp readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 via-55% to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-black/25 sm:hidden" />

        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2.5 rounded-full bg-black/40 px-3.5 py-1.5 backdrop-blur-xs">
                <span className="h-px w-5 bg-secondary-fixed-dim" />
                <span className="font-label-md uppercase text-secondary-fixed-dim">
                  Sri Ayyappa Kshetram &bull; K.K. Nagar
                </span>
              </div>

              <h1 className="font-display-lg text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                Donations &amp; Seva
              </h1>

              <p className="font-body-lg mt-4 max-w-xl text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
                Every offering supports daily worship, sacred Annadhanam, and
                the preservation of our Kerala-style shrine established in 1973.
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
            const isSelected = purpose === item.purpose;

            return (
              <button
                key={item.purpose}
                type="button"
                onClick={() => handleSelectPurposeCard(item.purpose)}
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
                      onChange={(e) => setPurpose(e.target.value)}
                      required
                      className={`${inputClass} cursor-pointer appearance-none pr-10`}
                    >
                      {DONATION_PURPOSES.map((p) => (
                        <option key={p.purpose} value={p.purpose}>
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

                {/* Amount Presets & Custom Input */}
                <div>
                  <label className={labelClass} htmlFor="custom-amount">
                    Donation Amount (INR)
                  </label>

                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {QUICK_AMOUNTS.map((preset) => {
                      const active = Number(amount) === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setAmount(String(preset))}
                          className={`cursor-pointer rounded-lg border py-2.5 text-sm font-semibold tabular-nums transition-colors ${
                            active
                              ? "border-primary-container bg-primary-container text-white"
                              : "border-outline-variant/70 bg-white text-primary hover:border-secondary-fixed-dim hover:bg-surface-container-low"
                          }`}
                        >
                          ₹{preset.toLocaleString("en-IN")}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative mt-2.5">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-on-surface-variant">
                      ₹
                    </span>
                    <input
                      id="custom-amount"
                      name="amount"
                      type="number"
                      min={101}
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="Enter custom amount (min ₹101)"
                      className={`${inputClass} pl-8 font-semibold tabular-nums`}
                    />
                  </div>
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
                      (optional)
                    </span>
                  </label>
                  <input
                    id="donor-email"
                    name="email"
                    type="email"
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
                    Official temple receipt and authorized payment instructions
                    are provided upon clicking <strong>Continue</strong> or
                    directly at the Sri Ayyappa Kshetram Temple Office.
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
                  <span>Continue</span>
                  <ArrowRight size={16} />
                </button>
              </form>

              {/* Confirmation Box */}
              {confirmation && (
                <div
                  ref={confirmationRef}
                  className="mt-6 rounded-xl border border-secondary-fixed-dim bg-secondary-fixed/50 p-5"
                >
                  <div className="flex items-center gap-2.5 text-on-secondary-fixed">
                    <CheckCircle2 size={20} className="shrink-0" />
                    <h3 className="font-title-md">
                      Sankalpam Details Recorded
                    </h3>
                  </div>

                  <p className="mt-2.5 text-sm leading-6 text-on-secondary-fixed-variant">
                    Thank you, <strong>{confirmation.devoteeName}</strong>. Your
                    offering of{" "}
                    <strong className="tabular-nums">
                      ₹{confirmation.amount.toLocaleString("en-IN")}
                    </strong>{" "}
                    toward <strong>&ldquo;{confirmation.purpose}&rdquo;</strong>{" "}
                    has been registered under Reference ID{" "}
                    <strong className="tabular-nums">
                      {confirmation.referenceId}
                    </strong>
                    .
                  </p>

                  <p className="mt-2 text-xs leading-5 text-on-secondary-fixed-variant">
                    Please proceed with the authorized payment instructions
                    provided by the Temple Office, or present your reference at
                    the K.K. Nagar Temple Counter to receive your official
                    stamped receipt.
                  </p>
                </div>
              )}
            </div>

            {/* RIGHT: OFFICE DESK & BLESSING */}
            <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-outline-variant/60 bg-surface">
                <div className="h-48 w-full overflow-hidden bg-surface-container">
                  <SacredImage
                    src={TEMPLE_IMAGES.donationAnnadhanam}
                    alt="Traditional brass Annadhanam vessels and banana leaf prasadam meal"
                    className="h-full w-full object-cover"
                    fallbackTitle="Annadhanam Seva"
                  />
                </div>

                <div className="p-5 sm:p-6">
                  <h3 className="font-title-lg text-primary">
                    Temple Office &amp; Receipt Desk
                  </h3>
                  <p className="font-body-sm mt-2 text-on-surface-variant">
                    Devotees preferring in-person offerings or endowment
                    registrations may visit the Temple Administrative Office
                    during darshan hours.
                  </p>

                  <div className="mt-5 space-y-3 border-t border-outline-variant/50 pt-4 text-xs text-on-surface sm:text-sm">
                    <div className="flex items-start gap-2.5">
                      <Clock3
                        size={16}
                        className="mt-0.5 shrink-0 text-secondary"
                      />
                      <span className="tabular-nums">
                        Morning: 6:00 AM – 11:00 AM &bull; Evening: 5:00 PM –
                        8:30 PM
                      </span>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <MapPin
                        size={16}
                        className="mt-0.5 shrink-0 text-secondary"
                      />
                      <span>C.P.W.D Quarters, K.K. Nagar, Chennai – 600078</span>
                    </div>

                    <a
                      href="tel:+914423660000"
                      className="inline-flex items-center gap-2.5 tabular-nums transition-colors hover:text-primary-container"
                    >
                      <Phone size={15} className="shrink-0 text-secondary" />
                      <span>+91 44 2366 0000</span>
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
    </main>
  );
}