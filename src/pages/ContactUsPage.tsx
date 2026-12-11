import { FormEvent, useEffect, useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Bus,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  TrainFront,
  X,
} from "lucide-react";

import type { InquiryRecord } from "../data/templeData";
import { TEMPLE_IMAGES } from "../data/templeData";
import { SacredImage } from "../components/SacredImage";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:1337/api";

interface InquiryResponse {
  success: boolean;
  message: string;
  data?: {
    id: string;
    referenceId: string;
    name: string;
    subject: string;
    createdAt: string;
  };
}

type FieldName = "name" | "phone" | "email" | "subject" | "message";
type FieldErrors = Partial<Record<FieldName, string>>;
type Notification = {
  type: "success" | "error";
  title: string;
  message: string;
};

const SUBJECTS = [
  "Pooja Inquiry",
  "Donation",
  "Temple Timings",
  "General",
] as const;

function validateField(field: FieldName, value: string): string {
  const trimmed = value.trim();

  switch (field) {
    case "name":
      if (!trimmed) return "Please enter your full name.";
      if (trimmed.length < 2) return "Name must contain at least 2 characters.";
      if (trimmed.length > 120) return "Name cannot exceed 120 characters.";
      if (!/^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u.test(trimmed)) {
        return "Use letters, spaces, apostrophes or hyphens only.";
      }
      return "";

    case "phone": {
      if (!trimmed) return "Please enter your phone number.";
      if (!/^[+\d\s().-]+$/.test(trimmed)) {
        return "Enter a valid phone number.";
      }
      const digits = trimmed.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 15) {
        return "Phone number must contain 7 to 15 digits.";
      }
      return "";
    }

    case "email":
      if (!trimmed) return "Please enter your email address.";
      if (trimmed.length > 254) return "Email address is too long.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
        return "Enter a valid email address.";
      }
      return "";

    case "subject":
      if (!SUBJECTS.includes(trimmed as (typeof SUBJECTS)[number])) {
        return "Please select a valid inquiry subject.";
      }
      return "";

    case "message":
      if (!trimmed) return "Please enter your message.";
      if (trimmed.length < 10)
        return "Message must contain at least 10 characters.";
      if (trimmed.length > 5000)
        return "Message cannot exceed 5,000 characters.";
      return "";

    default:
      return "";
  }
}

const labelClass =
  "block text-xs font-semibold uppercase tracking-wider text-primary";

export function ContactUsPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Pooja Inquiry");
  const [message, setMessage] = useState("");

  const [submittedRecord, setSubmittedRecord] =
    useState<InquiryRecord | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {},
  );
  const [notification, setNotification] = useState<Notification | null>(null);

  const values: Record<FieldName, string> = {
    name,
    phone,
    email,
    subject,
    message,
  };

  useEffect(() => {
    if (!notification) return;

    const timer = window.setTimeout(
      () => {
        setNotification(null);
      },
      notification.type === "success" ? 7000 : 6000,
    );

    return () => window.clearTimeout(timer);
  }, [notification]);

  const validateOne = (field: FieldName, value: string) => {
    const error = validateField(field, value);
    setErrors((previous) => ({ ...previous, [field]: error }));
    return error;
  };

  const handleBlur = (field: FieldName) => {
    setTouched((previous) => ({ ...previous, [field]: true }));
    validateOne(field, values[field]);
  };

  const handleChange = (
    field: FieldName,
    value: string,
    setter: (value: string) => void,
  ) => {
    setter(value);
    setNotification(null);

    if (touched[field]) {
      setErrors((previous) => ({
        ...previous,
        [field]: validateField(field, value),
      }));
    }
  };

  const inputClass = (field: FieldName) =>
    `mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-on-surface outline-none transition placeholder:text-on-surface-variant/60 ${
      touched[field] && errors[field]
        ? "border-red-500 ring-2 ring-red-100"
        : "border-outline-variant/80 focus:border-secondary focus:ring-2 focus:ring-secondary-fixed-dim/30"
    }`;

  const fieldError = (field: FieldName) =>
    touched[field] && errors[field] ? (
      <p
        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
        role="alert"
      >
        <AlertCircle size={14} className="shrink-0" />
        <span>{errors[field]}</span>
      </p>
    ) : null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    const allFields: FieldName[] = [
      "name",
      "phone",
      "email",
      "subject",
      "message",
    ];

    const nextErrors: FieldErrors = {};
    allFields.forEach((field) => {
      nextErrors[field] = validateField(field, values[field]);
    });

    setTouched({
      name: true,
      phone: true,
      email: true,
      subject: true,
      message: true,
    });
    setErrors(nextErrors);

    const firstInvalidField = allFields.find((field) => nextErrors[field]);

    if (firstInvalidField) {
      setNotification({
        type: "error",
        title: "Please check your details",
        message:
          nextErrors[firstInvalidField] ||
          "Please correct the highlighted fields.",
      });

      document.getElementById(`contact-${firstInvalidField}`)?.focus();
      return;
    }

    setIsSubmitting(true);
    setNotification(null);
    setSubmittedRecord(null);

    try {
      const response = await fetch(`${API_URL}/inquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim().toLowerCase(),
          subject,
          message: message.trim(),
        }),
      });

      const result = (await response
        .json()
        .catch(() => null)) as InquiryResponse | null;

      if (!response.ok || !result?.success || !result.data?.referenceId) {
        const serverMessage =
          (result as any)?.error?.message ||
          result?.message ||
          `Unable to submit your inquiry (HTTP ${response.status}).`;
        throw new Error(serverMessage);
      }

      const saved: InquiryRecord = {
        id: result.data.referenceId,
        name: result.data.name,
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        subject: result.data.subject,
        message: message.trim(),
        createdAt: result.data.createdAt,
      };

      setSubmittedRecord(saved);
      setNotification({
        type: "success",
        title: "Inquiry submitted successfully",
        message: `Your reference number is ${saved.id}. The Temple Office has received your message.`,
      });

      setName("");
      setPhone("");
      setEmail("");
      setSubject("Pooja Inquiry");
      setMessage("");
      setErrors({});
      setTouched({});
    } catch (error) {
      console.error("Inquiry submission error:", error);

      const errorMessage =
        error instanceof TypeError
          ? "Unable to connect to the Temple server. Please check your internet connection and try again."
          : error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.";

      setNotification({
        type: "error",
        title: "Message could not be sent",
        message: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="w-full overflow-x-clip bg-surface text-on-surface">
      {/* =====================================================
          01. HERO BANNER
      ===================================================== */}
      <section className="relative flex min-h-[360px] items-center bg-primary pt-28 pb-16 sm:min-h-[420px] sm:pt-32 sm:pb-20">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${TEMPLE_IMAGES.contactHero}')` }}
          aria-hidden="true"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 via-55% to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-black/25 sm:hidden" />

        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full bg-black/40 px-3.5 py-1.5 backdrop-blur-xs">
              <span className="h-px w-5 bg-secondary-fixed-dim" />
              <span className="font-label-md uppercase text-secondary-fixed-dim">
                Est. 1973 &bull; K.K. Nagar, Chennai
              </span>
            </div>

            <h1 className="font-display-lg text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
              Contact Us
            </h1>

            <p className="font-body-lg mt-4 max-w-xl text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
              Reach out to the Sri Ayyappa Kshetram office for pooja inquiries,
              Annadanam sponsorships, darshan timings, or directions to the
              temple.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          02. CONTACT DETAILS & INQUIRY FORM
      ===================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* LEFT COLUMN: OFFICE DETAILS */}
          <div className="space-y-5 lg:col-span-5">
            <div>
              <p className="font-label-md uppercase text-secondary">
                Sanctuary Details
              </p>
              <h2 className="font-headline-md mt-2 text-primary">
                Temple Office &amp; Address
              </h2>
            </div>

            {/* Address Card */}
            <div className="flex items-start gap-3.5 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-container text-white">
                <MapPin size={19} />
              </div>
              <div className="min-w-0">
                <h3 className="font-title-md text-primary">Temple Address</h3>
                <p className="font-body-sm mt-1 text-on-surface-variant">
                  Sri Ayyappa Kshetram
                  <br />
                  C.P.W.D Quarters, K.K. Nagar
                  <br />
                  Chennai – 600078, Tamil Nadu
                </p>
              </div>
            </div>

            {/* Phone & Email */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <a
                href="tel:+914423660000"
                className="group flex items-start gap-3.5 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5 transition-colors hover:border-secondary-fixed-dim"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-container text-primary-container transition-colors group-hover:bg-primary-container group-hover:text-white">
                  <Phone size={18} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-title-md text-primary">Telephone</h3>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums text-on-surface">
                    +91 44 2366 0000
                  </p>
                  <p className="mt-0.5 text-xs text-secondary">
                    Available during office hours
                  </p>
                </div>
              </a>

              <a
                href="mailto:info@sriayyappakshetram.org"
                className="group flex items-start gap-3.5 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5 transition-colors hover:border-secondary-fixed-dim"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-container text-primary-container transition-colors group-hover:bg-primary-container group-hover:text-white">
                  <Mail size={18} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-title-md text-primary">Email</h3>
                  <p className="mt-0.5 truncate text-sm font-semibold text-on-surface">
                    info@sriayyappakshetram.org
                  </p>
                  <p className="mt-0.5 text-xs text-secondary">
                    For seva &amp; general inquiries
                  </p>
                </div>
              </a>
            </div>

            {/* Office Hours */}
            <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low p-5">
              <div className="flex items-center gap-2.5">
                <Clock3 size={18} className="text-secondary" />
                <h3 className="font-title-md text-primary">
                  Temple Office Hours
                </h3>
              </div>

              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between rounded-lg border border-outline-variant/40 bg-white px-4 py-2.5">
                  <span className="text-on-surface-variant">Morning</span>
                  <span className="font-semibold tabular-nums text-primary">
                    06:00 AM – 11:00 AM
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-outline-variant/40 bg-white px-4 py-2.5">
                  <span className="text-on-surface-variant">Evening</span>
                  <span className="font-semibold tabular-nums text-primary">
                    05:00 PM – 08:30 PM
                  </span>
                </div>
              </div>

              <p className="mt-3 text-xs leading-5 text-on-surface-variant">
                Open all days of the week. Extended hours apply during
                Mandala-Makaravilakku season and special festival days.
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: INQUIRY FORM */}
          <div className="rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5 shadow-xs sm:p-8 lg:col-span-7">
            <div className="border-b border-outline-variant/50 pb-5">
              <p className="font-label-md uppercase text-secondary">
                Write to Us
              </p>
              <h2 className="font-headline-md mt-2 text-primary">
                Devotee Inquiry Form
              </h2>
              <p className="font-body-sm mt-1.5 text-on-surface-variant">
                Share your questions regarding pooja bookings, Annadanam
                contributions, or temple schedules.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="contact-name">
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) =>
                      handleChange("name", e.target.value, setName)
                    }
                    onBlur={() => handleBlur("name")}
                    aria-invalid={Boolean(touched.name && errors.name)}
                    aria-describedby="contact-name-error"
                    placeholder="Enter your name"
                    className={inputClass("name")}
                  />
                  <div id="contact-name-error">{fieldError("name")}</div>
                </div>

                <div>
                  <label className={labelClass} htmlFor="contact-phone">
                    Phone Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    required
                    maxLength={20}
                    value={phone}
                    onChange={(e) =>
                      handleChange("phone", e.target.value, setPhone)
                    }
                    onBlur={() => handleBlur("phone")}
                    aria-invalid={Boolean(touched.phone && errors.phone)}
                    aria-describedby="contact-phone-error"
                    placeholder="Enter mobile number"
                    className={`${inputClass("phone")} tabular-nums`}
                  />
                  <div id="contact-phone-error">{fieldError("phone")}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="contact-email">
                    Email Address <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) =>
                      handleChange("email", e.target.value, setEmail)
                    }
                    onBlur={() => handleBlur("email")}
                    aria-invalid={Boolean(touched.email && errors.email)}
                    aria-describedby="contact-email-error"
                    placeholder="Enter email address"
                    className={inputClass("email")}
                  />
                  <div id="contact-email-error">{fieldError("email")}</div>
                </div>

                <div>
                  <label className={labelClass} htmlFor="inquiry-subject">
                    Subject
                  </label>
                  <div className="relative">
                    <select
                      id="inquiry-subject"
                      name="subject"
                      value={subject}
                      onChange={(e) =>
                        handleChange("subject", e.target.value, setSubject)
                      }
                      onBlur={() => handleBlur("subject")}
                      aria-invalid={Boolean(touched.subject && errors.subject)}
                      aria-describedby="contact-subject-error"
                      className={`${inputClass("subject")} cursor-pointer appearance-none pr-10`}
                    >
                      {SUBJECTS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3.5 top-1/2 mt-0.5 -translate-y-1/2 text-secondary"
                    />
                  </div>
                  <div id="contact-subject-error">{fieldError("subject")}</div>
                </div>
              </div>

              <div>
                <label className={labelClass} htmlFor="contact-message">
                  Message <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  maxLength={5000}
                  value={message}
                  onChange={(e) =>
                    handleChange("message", e.target.value, setMessage)
                  }
                  onBlur={() => handleBlur("message")}
                  aria-invalid={Boolean(touched.message && errors.message)}
                  aria-describedby="contact-message-error contact-message-count"
                  placeholder="Enter your message"
                  className={`${inputClass("message")} resize-y`}
                />
                <div className="mt-1 flex items-center justify-between gap-3">
                  <div id="contact-message-error">{fieldError("message")}</div>
                  <span
                    id="contact-message-count"
                    className={`ml-auto text-xs tabular-nums ${
                      message.length > 4800
                        ? "font-semibold text-amber-600"
                        : "text-on-surface-variant"
                    }`}
                  >
                    {message.length}/5000
                  </span>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 border-t border-outline-variant/50 pt-5 sm:flex-row sm:items-center">
                <span className="text-xs text-on-surface-variant">
                  Our office typically responds within 24 hours.
                </span>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary-container px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {isSubmitting ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Send size={15} />
                  )}
                  <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
                </button>
              </div>

              {/* Submission Notification */}
              {notification && (
                <div
                  role={notification.type === "error" ? "alert" : "status"}
                  aria-live={
                    notification.type === "error" ? "assertive" : "polite"
                  }
                  className={`flex items-start gap-3 rounded-xl border p-4 ${
                    notification.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-red-200 bg-red-50 text-red-900"
                  }`}
                >
                  {notification.type === "success" ? (
                    <CheckCircle2
                      size={19}
                      className="mt-0.5 shrink-0 text-emerald-600"
                    />
                  ) : (
                    <AlertCircle
                      size={19}
                      className="mt-0.5 shrink-0 text-red-600"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">
                      {notification.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-5">
                      {notification.message}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Dismiss notification"
                    onClick={() => setNotification(null)}
                    className="cursor-pointer rounded-md p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              {/* Persistent Success Confirmation */}
              {submittedRecord && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                    <BadgeCheck size={18} />
                    <span>Swamiye Saranam Ayyappa</span>
                  </div>
                  <p className="mt-2 text-sm leading-6">
                    Thank you, <strong>{submittedRecord.name}</strong>. Your
                    inquiry regarding{" "}
                    <strong>{submittedRecord.subject}</strong> has been received
                    by the Temple Office.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-3.5 py-2.5 text-xs">
                    <span className="font-medium text-emerald-800">
                      Inquiry Reference
                    </span>
                    <span className="font-bold tracking-wide tabular-nums text-emerald-950">
                      {submittedRecord.id}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-emerald-800">
                    Please keep this reference number for future communication.
                  </p>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* =====================================================
          03. LOCATION & DIRECTIONS
      ===================================================== */}
      <section className="border-t border-outline-variant/50 bg-surface-container-lowest py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-5">
              <div>
                <p className="font-label-md uppercase text-secondary">
                  Pilgrim Transit
                </p>
                <h2 className="font-headline-md mt-2 text-primary">
                  Location &amp; Directions
                </h2>
              </div>

              <p className="font-body-sm text-on-surface-variant">
                Situated in the peaceful residential enclave of C.P.W.D
                Quarters, K.K. Nagar, the temple is easily accessible from all
                parts of Chennai.
              </p>

              <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-xl border border-outline-variant/50 bg-surface p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-container text-primary-container">
                    <TrainFront size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-primary">
                      Nearest Metro
                    </h3>
                    <p className="mt-0.5 text-xs leading-5 text-on-surface-variant">
                      Ashok Nagar Metro &amp; Vadapalani Metro (approx. 2.5 km)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-outline-variant/50 bg-surface p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-container text-primary-container">
                    <Bus size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-primary">
                      Bus Terminus
                    </h3>
                    <p className="mt-0.5 text-xs leading-5 text-on-surface-variant">
                      K.K. Nagar Bus Terminus &amp; PSBB School Landmark (5 min
                      walk)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="h-80 w-full overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container lg:col-span-7 lg:h-96">
              <SacredImage
                src={TEMPLE_IMAGES.locationMap}
                alt="Map illustrating C.P.W.D Quarters, K.K. Nagar, Chennai temple surroundings"
                className="h-full w-full object-cover"
                fallbackTitle="C.P.W.D Quarters, K.K. Nagar, Chennai – 600078"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}