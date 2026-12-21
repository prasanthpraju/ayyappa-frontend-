import { FormEvent, useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Heart,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  RefreshCw,
  ShieldCheck,
  UserRound,
  X,
  XCircle,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL
).replace(/\/$/, "");

const CUSTOMER_ID_KEY = "sak_customer_id";

interface Customer {
  id: number;
  documentId?: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  address?: string | null;
  isActive: boolean;
}

type AuthView = "login" | "register" | "forgot" | "reset";

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  retryAfterRefresh = true,
): Promise<T> {
  const request = () =>
    fetch(`${API_URL}${endpoint}`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

  let response = await request();

  const excludedEndpoints = [
    "/customers/login",
    "/customers/register",
    "/customers/refresh",
    "/customers/forgot-password",
    "/customers/reset-password",
  ];

  if (
    retryAfterRefresh &&
    response.status === 401 &&
    !excludedEndpoints.includes(endpoint)
  ) {
    const refreshResponse = await fetch(`${API_URL}/customers/refresh`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (refreshResponse.ok) {
      response = await request();
    }
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(result.message || "Something went wrong");
  }

  return result as T;
}

/**
- Checks whether a customer account exists before attempting login.
- Backend endpoint required: GET /customers/check-email?email=<email>
- Expected response: { success: true, exists: boolean }
 */
async function checkCustomerEmail(email: string): Promise<boolean> {
  const response = await fetch(
    `${API_URL}/customers/check-email?email=${encodeURIComponent(email.trim().toLowerCase())}`,
    {
      method: "GET",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    },
  );

  const result = await response.json().catch(() => ({}));

  if (!response.ok || typeof result.exists !== "boolean") {
    throw new Error(
      result.message || "Unable to verify this email right now. Please try again.",
    );
  }

  return result.exists;
}

interface CustomerOrderBooking {
  documentId?: string;
  bookingNumber?: string;
  bookingDate?: string;
  bookingStatus?: string;
  totalAmount?: number | string;
  devoteeName?: string;
  devoteePhone?: string;
}

interface CustomerPayment {
  documentId: string;
  paymentNumber?: string;
  amount?: number | string;
  transactionId?: string | null;
  paymentStatus: "PENDING_VERIFICATION" | "VERIFIED" | "REJECTED" | string;
  adminRemarks?: string | null;
  createdAt?: string;
  verifiedAt?: string | null;
  bookings?: CustomerOrderBooking[];
}

interface CustomerDonation {
  documentId: string;
  donationNumber: string;
  donorName: string;
  phoneNumber: string;
  email: string;
  donationType:
    | "ANNADHANAM"
    | "NITHYA_POOJA"
    | "TEMPLE_MAINTENANCE"
    | "THIRU_UTHSAVAM"
    | string;
  amount: number | string;
  paymentStatus: "PENDING_VERIFICATION" | "VERIFIED" | "REJECTED" | string;
  createdAt?: string;
  verifiedAt?: string | null;
  paymentNumber?: string | null;
  transactionId?: string | null;
  linkedPaymentStatus?: string | null;
  adminRemarks?: string | null;
  paymentScreenshotUrl?: string | null;
  payment?: {
    paymentNumber?: string | null;
    transactionId?: string | null;
    paymentStatus?: string | null;
    verifiedAt?: string | null;
    adminRemarks?: string | null;
    paymentScreenshotUrl?: string | null;
  } | null;
}

const DONATION_PURPOSE_LABELS: Record<string, string> = {
  ANNADHANAM: "Annadhanam",
  NITHYA_POOJA: "Nithya Pooja",
  TEMPLE_MAINTENANCE: "Temple Maintenance",
  THIRU_UTHSAVAM: "Thiru Uthsavam",
};

const formatDonationPurpose = (value?: string) => {
  if (!value) return "Temple Donation";
  return DONATION_PURPOSE_LABELS[value] || value.replaceAll("_", " ");
};

const formatDonationStatus = (status?: string) => {
  if (status === "VERIFIED") return "Verified";
  if (status === "REJECTED") return "Rejected";
  return "Awaiting Verification";
};

interface MyProfilePageProps {
  modal?: boolean;
  onClose?: () => void;
  onAuthenticated?: () => void;
}

export function MyProfilePage({
  modal = false,
  onClose,
  onAuthenticated,
}: MyProfilePageProps = {}) {
  const [view, setView] = useState<AuthView>("login");
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<CustomerPayment[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [donations, setDonations] = useState<CustomerDonation[]>([]);
  const [donationsLoading, setDonationsLoading] = useState(false);
  const [donationsError, setDonationsError] = useState("");
  const [highlightedOrder, setHighlightedOrder] = useState("");
  const [flippedOrders, setFlippedOrders] = useState<string[]>([]);
  const [activeSection, setActiveSection] = useState<
    "profile" | "orders" | "donations" | "security"
  >("profile");

  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailNotRegistered, setEmailNotRegistered] = useState(false);

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [registerForm, setRegisterForm] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
  });

  const [forgotEmail, setForgotEmail] = useState("");

  const [securityForgot, setSecurityForgot] = useState(false);

  const [changePasswordForm, setChangePasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [resetForm, setResetForm] = useState({
    password: "",
    confirmPassword: "",
  });

  const [profileForm, setProfileForm] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    address: "",
  });

  const getResetToken = () => {
    const hashQuery = window.location.hash.split("?")[1] || "";
    return new URLSearchParams(hashQuery).get("resetToken") || "";
  };

  const loadProfile = async () => {
    try {
      const result = await apiRequest<{
        success: boolean;
        customer: Customer;
      }>("/customers/me");

      setCustomer(result.customer);
      localStorage.setItem(CUSTOMER_ID_KEY, String(result.customer.id));
      if (modal) onAuthenticated?.();

      setProfileForm({
        fullName: result.customer.fullName || "",
        email: result.customer.email || "",
        phoneNumber: result.customer.phoneNumber || "",
        address: result.customer.address || "",
      });
    } catch {
      setCustomer(null);
      localStorage.removeItem(CUSTOMER_ID_KEY);
    } finally {
      setProfileLoading(false);
    }
  };

  const loadOrders = async () => {
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const result = await apiRequest<{
        success: boolean;
        payments?: CustomerPayment[];
      }>("/payments/my-payments");
      setOrders(Array.isArray(result.payments) ? result.payments : []);
    } catch (err) {
      setOrdersError(
        err instanceof Error ? err.message : "Unable to load your orders.",
      );
    } finally {
      setOrdersLoading(false);
    }
  };

  const loadDonations = async () => {
    setDonationsLoading(true);
    setDonationsError("");
    try {
      const result = await apiRequest<{
        success: boolean;
        donations?: CustomerDonation[];
      }>("/donations/my-donations");
      setDonations(Array.isArray(result.donations) ? result.donations : []);
    } catch (err) {
      setDonationsError(
        err instanceof Error
          ? err.message
          : "Unable to load your donation history.",
      );
    } finally {
      setDonationsLoading(false);
    }
  };

  useEffect(() => {
    if (customer?.id) {
      void loadOrders();
      void loadDonations();
    } else {
      setOrders([]);
      setDonations([]);
    }
  }, [customer?.id]);

  useEffect(() => {
    const token = getResetToken();
    if (token) {
      setView("reset");
    }
    const params = new URLSearchParams(window.location.hash.split("?")[1] || "");
    setHighlightedOrder(params.get("order") || "");
    void loadProfile();
  }, []);

  const clearMessages = () => {
    setMessage("");
    setError("");
    setEmailNotRegistered(false);
  };

  const renderToastNotification = () => {
    if (!message && !error) return null;
    const isError = Boolean(error);
    return (
      <div
        role="alert"
        aria-live="assertive"
        className={`fixed right-4 top-24 z-[120] flex max-w-sm items-start gap-3 rounded-xl border px-4 py-3.5 text-sm shadow-xl transition-all ${
          isError
            ? "border-red-200 bg-red-50 text-red-800"
            : "border-emerald-200 bg-emerald-50 text-emerald-900"
        }`}
      >
        {isError ? (
          <XCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
        ) : (
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" />
        )}
        <p className="flex-1 leading-5">{error || message}</p>
        <button
          type="button"
          onClick={clearMessages}
          aria-label="Close notification"
          className="shrink-0 cursor-pointer rounded-md p-0.5 opacity-70 hover:opacity-100"
        >
          <X size={15} />
        </button>
      </div>
    );
  };

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    clearMessages();

    const email = loginForm.email.trim().toLowerCase();
    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      // First identify whether this email belongs to a registered devotee.
      const accountExists = await checkCustomerEmail(email);

      if (!accountExists) {
        setRegisterForm((previous) => ({ ...previous, email }));
        setView("register");
        setEmailNotRegistered(true);
        setMessage(
          "This email is not registered yet. Please create your devotee account to continue with your booking.",
        );
        return;
      }

      const result = await apiRequest<{
        success: boolean;
        customer: Customer;
      }>("/customers/login", {
        method: "POST",
        body: JSON.stringify({ ...loginForm, email }),
      });

      localStorage.setItem(CUSTOMER_ID_KEY, String(result.customer.id));
      setCustomer(result.customer);

      setProfileForm({
        fullName: result.customer.fullName,
        email: result.customer.email,
        phoneNumber: result.customer.phoneNumber,
        address: result.customer.address || "",
      });

      setMessage("Login successful. Welcome!");
      onAuthenticated?.();

      const returnTo = sessionStorage.getItem("sak_auth_return_to");
      if (
        returnTo &&
        ["#online-booking", "#booking-cart"].includes(returnTo)
      ) {
        sessionStorage.removeItem("sak_auth_return_to");
        window.location.hash = returnTo;
      } else if (!modal) {
        window.location.hash = "#home";
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unable to login";
      setError(
        /invalid email or password/i.test(errorMessage)
          ? "The email is registered, but the password is incorrect. Please try again or use Forgot Password."
          : errorMessage,
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event: FormEvent) => {
    event.preventDefault();
    clearMessages();

    if (registerForm.password !== registerForm.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (registerForm.password.length < 8) {
      setError("Password must contain at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      await apiRequest("/customers/register", {
        method: "POST",
        body: JSON.stringify(registerForm),
      });

      setLoginForm({
        email: registerForm.email,
        password: "",
      });

      setView("login");
      setMessage("Registration successful. Please log in.");
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Registration failed";

      if (/email is already registered|email already exists/i.test(errorMessage)) {
        setLoginForm({ email: registerForm.email.trim().toLowerCase(), password: "" });
        setView("login");
        setMessage("This email already has an account. Please sign in instead.");
        setError("");
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (event: FormEvent) => {
    event.preventDefault();
    clearMessages();

    const email = forgotEmail.trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      // Only registered customer accounts are allowed to request a reset link.
      // If the email is not registered, do not call the forgot-password API
      // and do not send any email.
      const accountExists = await checkCustomerEmail(email);

      if (!accountExists) {
        setEmailNotRegistered(true);
        setError(
          "This email is not registered with Sri Ayyappa Kshetram. No password reset email was sent. Please check your email or create a new devotee account.",
        );
        return;
      }

      const result = await apiRequest<{
        success: boolean;
        message: string;
      }>("/customers/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });

      setMessage(
        result.message ||
          "Password reset link sent successfully. Please check your registered email inbox.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to verify your email or send the reset link. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (event: FormEvent) => {
    event.preventDefault();
    clearMessages();

    const token = getResetToken();
    if (!token) {
      setError("Invalid password reset link");
      return;
    }

    if (resetForm.password !== resetForm.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (resetForm.password.length < 8) {
      setError("Password must contain at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      const result = await apiRequest<{
        success: boolean;
        message: string;
      }>("/customers/reset-password", {
        method: "POST",
        body: JSON.stringify({
          token,
          newPassword: resetForm.password,
          confirmPassword: resetForm.confirmPassword,
        }),
      });

      window.history.replaceState(null, "", "#profile");
      setView("login");
      setLoginForm({ email: "", password: "" });
      setMessage(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (event: FormEvent) => {
    event.preventDefault();
    clearMessages();

    const { currentPassword, newPassword, confirmPassword } = changePasswordForm;
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please complete all password fields.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }
    if (currentPassword === newPassword) {
      setError("Current password and new password cannot be the same. Please choose a different password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match. Please try again.");
      return;
    }

    setLoading(true);
    try {
      await apiRequest<{ success: boolean; message: string }>(
        "/customers/change-password",
        {
          method: "POST",
          body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
        },
      );

      setChangePasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setMessage("Password changed successfully.");
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to change password.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (event: FormEvent) => {
    event.preventDefault();
    clearMessages();

    const normalizedEmail = profileForm.email.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const result = await apiRequest<{
        success: boolean;
        customer: Customer;
      }>("/customers/me", {
        method: "PUT",
        body: JSON.stringify({
          ...profileForm,
          email: normalizedEmail,
        }),
      });

      setCustomer(result.customer);
      setProfileForm({
        fullName: result.customer.fullName || "",
        email: result.customer.email || "",
        phoneNumber: result.customer.phoneNumber || "",
        address: result.customer.address || "",
      });
      setEditing(false);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Profile update failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);

    try {
      await apiRequest("/customers/logout", { method: "POST" }, false);
    } catch {
      // Clear local state even if request fails.
    } finally {
      localStorage.removeItem(CUSTOMER_ID_KEY);
      setCustomer(null);
      setDonations([]);
      setEditing(false);
      setView("login");
      setMessage("You have been logged out successfully.");
      setError("");
      setLoading(false);
    }
  };

  const inputClass =
    "min-h-12 w-full rounded-xl border border-outline-variant/80 bg-white py-3 pl-11 pr-4 text-base text-on-surface outline-none transition placeholder:text-on-surface-variant/60 focus:border-secondary focus:ring-2 focus:ring-secondary-fixed-dim/30 sm:text-sm";

  const labelClass =
    "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-primary";

  const primaryButton =
    "flex w-full cursor-pointer items-center justify-center rounded-lg bg-primary-container px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-55";

  const renderInput = (
    label: string,
    icon: ReactNode,
    value: string,
    onChange: (value: string) => void,
    type = "text",
    placeholder = "",
  ) => (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary">
          {icon}
        </span>
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required
          className={inputClass}
        />
      </div>
    </div>
  );

  const renderPasswordInput = (
    label: string,
    value: string,
    onChange: (value: string) => void,
  ) => (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="relative">
        <Lock
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary"
        />
        <input
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
          minLength={8}
          placeholder="Minimum 8 characters"
          className={`${inputClass} pr-11`}
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-on-surface-variant hover:text-primary"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );

  if (profileLoading) {
    return (
      <main
        className={
          modal
            ? "fixed inset-0 z-[100] flex items-center justify-center bg-[#1b090b]/65 p-4 backdrop-blur-sm"
            : "flex min-h-screen items-center justify-center bg-surface px-4 pt-24"
        }
      >
        <div className="flex flex-col items-center rounded-2xl bg-white px-8 py-7 text-center shadow-xl">
          <Loader2 size={30} className="animate-spin text-primary-container" />
          <p className="mt-3 text-sm font-semibold text-primary">
            Loading your profile...
          </p>
          {modal && (
            <button
              type="button"
              onClick={onClose}
              className="mt-5 min-h-10 rounded-lg border border-outline-variant px-5 py-2 text-sm font-semibold text-primary hover:bg-surface-container-low"
            >
              Cancel
            </button>
          )}
        </div>
      </main>
    );
  }

  /* =====================================================
     AUTHENTICATED PROFILE VIEW
  ===================================================== */
  if (customer) {
    return (
      <main className="min-h-screen bg-surface pt-24 pb-16 sm:pt-28">
        {renderToastNotification()}
        <div className="mx-auto max-w-6xl px-4 sm:px-8 lg:px-12">
          <div className="border-b border-outline-variant/60 pb-6">
            <p className="font-label-md uppercase text-secondary">
              Sri Ayyappa Kshetram &bull; Devotee Account
            </p>
            <h1 className="font-headline-lg mt-2 text-primary">My Profile</h1>
            <p className="font-body-sm mt-1.5 text-on-surface-variant">
              Manage your personal details, bookings, and donations.
            </p>
          </div>

          {message && (
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              {message}
            </div>
          )}

          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
            {/* SIDEBAR */}
            <aside className="rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-6 lg:col-span-4">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-container text-white">
                  <UserRound size={26} />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-base font-bold text-primary">
                    {customer.fullName}
                  </h2>
                  <p className="truncate text-xs text-on-surface-variant">
                    {customer.email}
                  </p>
                </div>
              </div>

              <nav className="mt-6 space-y-1.5 border-t border-outline-variant/50 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection("profile");
                    setEditing(false);
                    clearMessages();
                  }}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                    activeSection === "profile" && !editing
                      ? "bg-surface-container text-primary"
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-primary"
                  }`}
                >
                  <UserRound size={16} />
                  Profile Details
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveSection("orders");
                    setEditing(false);
                    clearMessages();
                    if (orders.length === 0) void loadOrders();
                  }}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                    activeSection === "orders"
                      ? "bg-surface-container text-primary"
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-primary"
                  }`}
                >
                  <CalendarDays size={16} />
                  My Orders
                  <span className="ml-auto rounded-full bg-[#f3e8d8] px-2 py-0.5 text-[10px] font-bold text-[#6b2630]">
                    {orders.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveSection("donations");
                    setEditing(false);
                    clearMessages();
                    if (donations.length === 0) void loadDonations();
                  }}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                    activeSection === "donations"
                      ? "bg-surface-container text-primary"
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-primary"
                  }`}
                >
                  <Heart size={16} />
                  My Donations
                  <span className="ml-auto rounded-full bg-[#f3e8d8] px-2 py-0.5 text-[10px] font-bold text-[#6b2630]">
                    {donations.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveSection("security");
                    setEditing(false);
                    clearMessages();
                  }}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                    activeSection === "security"
                      ? "bg-surface-container text-primary"
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-primary"
                  }`}
                >
                  <ShieldCheck size={16} />
                  Password & Security
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveSection("profile");
                    setProfileForm({
                      fullName: customer.fullName || "",
                      email: customer.email || "",
                      phoneNumber: customer.phoneNumber || "",
                      address: customer.address || "",
                    });
                    setEditing(true);
                    clearMessages();
                  }}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                    editing
                      ? "bg-surface-container text-primary"
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-primary"
                  }`}
                >
                  <Pencil size={16} />
                  Edit Profile
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loading}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <LogOut size={16} />
                  {loading ? "Logging out..." : "Logout"}
                </button>
              </nav>
            </aside>

            {/* MAIN CONTENT */}
            <div className="space-y-6 lg:col-span-8">
              {activeSection === "profile" && (
                <div className="rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-6 sm:p-8">
                  <div className="mb-6 flex items-center justify-between gap-3 border-b border-outline-variant/50 pb-4">
                    <div>
                      <h2 className="font-title-lg text-primary">
                        {editing ? "Edit Profile" : "Personal Information"}
                      </h2>
                      <p className="mt-0.5 text-xs text-on-surface-variant">
                        {editing
                          ? "Update your contact information below."
                          : "Your registered devotee information."}
                      </p>
                    </div>

                     
                  </div>

                  {editing ? (
                    <form onSubmit={handleUpdateProfile} className="space-y-4">
                      {renderInput(
                        "Full Name",
                        <UserRound size={16} />,
                        profileForm.fullName,
                        (value) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            fullName: value,
                          })),
                      )}

                      {renderInput(
                        "Mobile Number",
                        <Phone size={16} />,
                        profileForm.phoneNumber,
                        (value) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            phoneNumber: value,
                          })),
                        "tel",
                      )}

                      {renderInput(
                        "Email Address",
                        <Mail size={16} />,
                        profileForm.email,
                        (value) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            email: value,
                          })),
                        "email",
                        "Enter your email address",
                      )}

                      <div>
                        <label className={labelClass}>Address</label>
                        <div className="relative">
                          <MapPin
                            size={16}
                            className="pointer-events-none absolute left-3.5 top-3 text-secondary"
                          />
                          <textarea
                            rows={3}
                            value={profileForm.address}
                            onChange={(event) =>
                              setProfileForm((prev) => ({
                                ...prev,
                                address: event.target.value,
                              }))
                            }
                            placeholder="Enter your address"
                            className={`${inputClass} resize-none`}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 pt-2">
                        <button
                          type="submit"
                          disabled={loading}
                          className={`${primaryButton} flex-1`}
                        >
                          {loading ? "Saving..." : "Save Changes"}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setProfileForm({
                              fullName: customer.fullName || "",
                              email: customer.email || "",
                              phoneNumber: customer.phoneNumber || "",
                              address: customer.address || "",
                            });
                            setEditing(false);
                            clearMessages();
                          }}
                          className="cursor-pointer rounded-lg border border-outline-variant px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-low"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <InfoItem
                        icon={<UserRound size={17} />}
                        label="Full Name"
                        value={customer.fullName}
                      />
                      <InfoItem
                        icon={<Mail size={17} />}
                        label="Email Address"
                        value={customer.email}
                      />
                      <InfoItem
                        icon={<Phone size={17} />}
                        label="Mobile Number"
                        value={customer.phoneNumber}
                      />
                      <InfoItem
                        icon={<MapPin size={17} />}
                        label="Address"
                        value={customer.address || "Not added"}
                      />
                    </div>
                  )}
                </div>
              )}

              {activeSection === "security" && (
                <section className="overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container-lowest">
                  <div className="border-b border-outline-variant/50 bg-[#fffaf0] px-6 py-6 sm:px-8">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f3e8d8] text-primary">
                        <ShieldCheck size={21} />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-primary">Password & Security</h2>
                        <p className="mt-1 text-xs text-on-surface-variant">Manage your account password and keep your devotee account secure.</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 sm:p-8">
                    <div className="mb-6 rounded-xl border border-outline-variant/50 bg-surface-container-low p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-primary">Account information</p>
                      <p className="mt-2 text-sm font-semibold text-on-surface">{customer.email}</p>
                      <p className="mt-1 text-xs leading-5 text-on-surface-variant">Your current password is never displayed. We verify it securely on the server before accepting a new password.</p>
                    </div>
                    {securityForgot ? (
                      <form onSubmit={handleForgotPassword} className="max-w-xl space-y-5">
                        <div>
                          <h3 className="text-base font-bold text-primary">Reset your password</h3>
                          <p className="mt-1 text-xs leading-5 text-on-surface-variant">We will send a secure reset link to your registered email address.</p>
                        </div>
                        <div>
                          <label className={labelClass}>Registered Email Address</label>
                          <input type="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} required placeholder="Enter your registered email" className={inputClass} />
                        </div>
                        <div className="flex flex-wrap gap-3">
                          <button type="submit" disabled={loading} className={`${primaryButton} sm:flex-1`}>{loading ? "Sending reset link..." : "Send Reset Link"}</button>
                          <button type="button" onClick={() => { setSecurityForgot(false); clearMessages(); }} className="rounded-lg border border-outline-variant px-5 py-3 text-sm font-semibold text-primary hover:bg-surface-container-low">Back</button>
                        </div>
                      </form>
                    ) : (
                    <form onSubmit={handleChangePassword} className="max-w-xl space-y-5">
                      <div>
                        <label className={labelClass}>Current Password</label>
                        <div className="relative">
                          <Lock
                            size={16}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary"
                          />
                          <input
                            type={showCurrentPassword ? "text" : "password"}
                            autoComplete="current-password"
                            value={changePasswordForm.currentPassword}
                            onChange={(e) => setChangePasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
                            required
                            placeholder="Enter your current password"
                            className={`${inputClass} pr-11`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowCurrentPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-on-surface-variant hover:text-primary"
                            aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                          >
                            {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className={labelClass}>New Password</label>
                        <div className="relative">
                          <Lock
                            size={16}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary"
                          />
                          <input
                            type={showNewPassword ? "text" : "password"}
                            autoComplete="new-password"
                            minLength={8}
                            value={changePasswordForm.newPassword}
                            onChange={(e) => setChangePasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                            required
                            placeholder="At least 8 characters"
                            className={`${inputClass} pr-11`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-on-surface-variant hover:text-primary"
                            aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                          >
                            {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className={labelClass}>Confirm New Password</label>
                        <div className="relative">
                          <Lock
                            size={16}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary"
                          />
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            autoComplete="new-password"
                            minLength={8}
                            value={changePasswordForm.confirmPassword}
                            onChange={(e) => setChangePasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                            required
                            placeholder="Re-enter your new password"
                            className={`${inputClass} pr-11`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-on-surface-variant hover:text-primary"
                            aria-label={showConfirmPassword ? "Hide confirm new password" : "Show confirm new password"}
                          >
                            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-col gap-3 border-t border-outline-variant/50 pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <button type="button" onClick={() => { setForgotEmail(customer.email); setSecurityForgot(true); clearMessages(); }} className="cursor-pointer text-left text-sm font-semibold text-primary underline-offset-4 hover:underline">Forgot your password?</button>
                        <button type="submit" disabled={loading} className={`${primaryButton} sm:w-auto sm:min-w-48`}>
                          {loading ? "Updating password..." : "Change Password"}
                        </button>
                      </div>
                    </form>
                    )}
                    <div className="mt-7 flex gap-3 rounded-xl border border-[#eadfce] bg-[#fffaf0] p-4">
                      <Lock size={18} className="mt-0.5 shrink-0 text-[#8b682d]" />
                      <p className="text-xs leading-5 text-on-surface-variant">For your protection, your existing password must be correct. After a successful change, you will remain signed in to your account.</p>
                    </div>
                  </div>
                </section>
              )}

              {/* CUSTOMER ORDERS */}
              {activeSection === "orders" && (
                <section id="customer-orders" className="scroll-mt-28 overflow-hidden rounded-2xl border border-[#eadfce] bg-[#fffdf9] shadow-[0_12px_40px_rgba(64,35,20,0.06)]">
                  <div className="relative overflow-hidden bg-gradient-to-r from-[#3b1018] via-[#5b1823] to-[#7a2730] px-5 py-6 text-white sm:px-7">
                    <div className="pointer-events-none absolute -right-8 -top-16 h-48 w-48 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -right-1 -top-8 h-32 w-32 rounded-full border border-white/10" />
                    <div className="relative flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#e8c98e]">Devotee dashboard</p>
                        <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-[28px]">My Orders</h2>
                        <p className="mt-1.5 max-w-md text-xs leading-5 text-white/70 sm:text-sm">
                          Your pooja bookings, payment updates and confirmation details in one place.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void loadOrders()}
                        disabled={ordersLoading}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white shadow-sm backdrop-blur transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Loader2 size={15} className={ordersLoading ? "animate-spin" : "hidden"} />
                        {ordersLoading ? "Refreshing..." : "↻  Refresh orders"}
                      </button>
                    </div>
                    <div className="relative mt-5 grid grid-cols-3 gap-2 sm:max-w-lg sm:gap-3">
                      {[
                        { label: "Total orders", value: orders.length },
                        { label: "Awaiting review", value: orders.filter((item) => item.paymentStatus === "PENDING_VERIFICATION").length },
                        { label: "Confirmed", value: orders.filter((item) => item.paymentStatus === "VERIFIED").length },
                      ].map((stat) => (
                        <div key={stat.label} className="rounded-xl border border-white/10 bg-white/[0.08] px-3 py-2.5 backdrop-blur">
                          <p className="text-xl font-bold tabular-nums sm:text-2xl">{stat.value}</p>
                          <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-white/65 sm:text-[10px]">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 sm:p-6">
                    {ordersError && (
                      <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{ordersError}</div>
                    )}

                    {ordersLoading && orders.length === 0 ? (
                      <div className="flex min-h-52 flex-col items-center justify-center text-center">
                        <Loader2 size={28} className="animate-spin text-[#8a2935]" />
                        <p className="mt-3 text-sm font-semibold text-primary">Loading your orders</p>
                        <p className="mt-1 text-xs text-on-surface-variant">Please wait while we retrieve your booking history.</p>
                      </div>
                    ) : orders.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-[#dfd1bf] bg-[#fcf8f1] px-5 py-12 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f1e6d6] text-[#762631]">
                          <CalendarDays size={25} />
                        </div>
                        <h3 className="mt-4 text-base font-bold text-[#45151d]">Your journey starts here</h3>
                        <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-[#806d63]">Once you submit a pooja booking and payment proof, your order card and verification updates will appear here.</p>
                      </div>
                    ) : (
                      <div className="grid min-w-0 grid-cols-1 gap-4 2xl:grid-cols-2">
                        {orders.map((order) => {
                          const verified = order.paymentStatus === "VERIFIED";
                          const rejected = order.paymentStatus === "REJECTED";
                          const pending = !verified && !rejected;
                          const isFlipped = flippedOrders.includes(order.documentId);
                          const statusLabel = verified ? "Booking confirmed" : rejected ? "Payment rejected" : "Awaiting verification";
                          const statusTone = verified
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : rejected
                              ? "border-rose-200 bg-rose-50 text-rose-800"
                              : "border-amber-200 bg-amber-50 text-amber-900";
                          const paidDate = order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                            : "—";
                          return (
                            <div key={order.documentId} className={`group min-w-0 [perspective:1400px] ${highlightedOrder === order.documentId ? "rounded-2xl ring-2 ring-[#b88b43] ring-offset-4" : ""}`}>
                              <div className={`relative min-h-[390px] w-full min-w-0 transition-transform duration-700 [transform-style:preserve-3d] ${isFlipped ? "[transform:rotateY(180deg)]" : ""}`}>
                                {/* FRONT OF ORDER CARD */}
                                <article className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-[#e9ddcc] bg-white shadow-[0_8px_28px_rgba(66,35,20,0.07)] [backface-visibility:hidden]">
                                  <div className="relative overflow-hidden bg-gradient-to-br from-[#fffaf1] via-[#fffdf9] to-[#f5eadb] px-5 pb-5 pt-5">
                                    <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full border-[18px] border-[#8a2935]/[0.04]" />
                                    <div className="relative flex items-start justify-between gap-3">
                                      <div className="min-w-0">
                                        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#9a7944]">Sri Ayyappa Kshetram</p>
                                        <p className="mt-2 break-all text-xs font-extrabold tracking-wide text-[#5a1b25]">{order.paymentNumber || `ORDER-${order.documentId.slice(-8)}`}</p>
                                        <p className="mt-1 text-[10px] text-[#8b776a]">Placed on {paidDate}</p>
                                      </div>
                                      <span className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-bold ${statusTone}`}>
                                        <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-current" />{statusLabel}
                                      </span>
                                    </div>
                                    <div className="relative mt-6 flex items-end justify-between gap-3">
                                      <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#92785d]">Order amount</p>
                                        <p className="mt-1 text-3xl font-extrabold tracking-tight text-[#45151d]">₹{Number(order.amount || 0).toLocaleString("en-IN")}</p>
                                      </div>
                                      <div className="mb-1 rounded-xl border border-[#eadbc5] bg-white/80 px-3 py-2 text-right">
                                        <p className="text-[9px] font-bold uppercase tracking-wider text-[#9a7944]">Payment</p>
                                        <p className="mt-0.5 text-[10px] font-extrabold text-[#5a1b25]">{order.paymentStatus.replaceAll("_", " ")}</p>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex flex-1 flex-col px-5 pb-4 pt-4">
                                    <div className="grid grid-cols-2 gap-2.5">
                                      <div className="rounded-xl bg-[#faf6ef] p-3">
                                        <p className="text-[9px] font-bold uppercase tracking-wider text-[#9a7944]">Devotee</p>
                                        <p className="mt-1 truncate text-xs font-bold text-[#4b2025]">{customer.fullName}</p>
                                      </div>
                                      <div className="rounded-xl bg-[#faf6ef] p-3">
                                        <p className="text-[9px] font-bold uppercase tracking-wider text-[#9a7944]">Bookings</p>
                                        <p className="mt-1 text-xs font-bold text-[#4b2025]">{order.bookings?.length || 0} pooja slot{order.bookings?.length === 1 ? "" : "s"}</p>
                                      </div>
                                    </div>
                                    <div className="mt-4">
                                      <div className="flex items-center justify-between text-[10px] font-semibold text-[#806d63]">
                                        <span>Order progress</span><span>{verified ? "Completed" : rejected ? "Action required" : "In review"}</span>
                                      </div>
                                      <div className="mt-2 flex items-center gap-1.5">
                                        <span className="h-2 flex-1 rounded-full bg-[#8a2935]" />
                                        <span className={`h-2 flex-1 rounded-full ${verified || pending || rejected ? "bg-[#8a2935]" : "bg-[#eadfce]"}`} />
                                        <span className={`h-2 flex-1 rounded-full ${verified ? "bg-emerald-600" : "bg-[#eadfce]"}`} />
                                      </div>
                                      <div className="mt-1.5 flex justify-between text-[9px] text-[#9a887a]"><span>Submitted</span><span>Verification</span><span>Confirmed</span></div>
                                    </div>
                                    <div className="mt-auto flex items-center justify-between border-t border-dashed border-[#e8ddcf] pt-4">
                                      <span className="text-[10px] text-[#927f70]">Tap to view full order details</span>
                                      <button type="button" onClick={() => setFlippedOrders((prev) => prev.includes(order.documentId) ? prev.filter((id) => id !== order.documentId) : [...prev, order.documentId])} className="inline-flex items-center gap-2 rounded-xl bg-[#5b1823] px-4 py-2.5 text-[11px] font-bold text-white shadow-sm transition hover:bg-[#762631] focus:outline-none focus:ring-2 focus:ring-[#b88b43] focus:ring-offset-2">
                                        View details <span aria-hidden="true">↗</span>
                                      </button>
                                    </div>
                                  </div>
                                </article>

                                {/* BACK OF ORDER CARD */}
                                <article className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-[#e9ddcc] bg-[#fffdf9] shadow-[0_8px_28px_rgba(66,35,20,0.07)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                                  <div className="flex items-center justify-between gap-3 bg-[#5b1823] px-5 py-4 text-white">
                                    <div>
                                      <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#e8c98e]">Order details</p>
                                      <p className="mt-1 text-sm font-bold">{order.paymentNumber || "Booking receipt"}</p>
                                    </div>
                                    <button type="button" onClick={() => setFlippedOrders((prev) => prev.filter((id) => id !== order.documentId))} className="rounded-lg border border-white/20 px-3 py-2 text-[10px] font-bold text-white transition hover:bg-white/10">← Back</button>
                                  </div>
                                  <div className="flex-1 space-y-3 overflow-y-auto p-4">
                                    <div className="grid grid-cols-2 gap-2">
                                      <div className="rounded-xl bg-[#f7f0e6] p-3">
                                        <p className="text-[9px] font-bold uppercase tracking-wider text-[#9a7944]">Transaction ID</p>
                                        <p className="mt-1 break-all text-[11px] font-bold text-[#4b2025]">{order.transactionId || "Screenshot submitted"}</p>
                                      </div>
                                      <div className="rounded-xl bg-[#f7f0e6] p-3">
                                        <p className="text-[9px] font-bold uppercase tracking-wider text-[#9a7944]">Submitted</p>
                                        <p className="mt-1 text-[11px] font-bold text-[#4b2025]">{order.createdAt ? new Date(order.createdAt).toLocaleString("en-IN") : "—"}</p>
                                      </div>
                                    </div>
                                    <div>
                                      <h3 className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#8a2935]">Pooja bookings ({order.bookings?.length || 0})</h3>
                                      {order.bookings?.length ? (
                                        <div className="space-y-2">
                                          {order.bookings.map((booking, index) => (
                                            <div key={booking.documentId || `${booking.bookingNumber}-${index}`} className="rounded-xl border border-[#eadfce] bg-white p-3">
                                              <div className="flex flex-wrap items-center justify-between gap-2">
                                                <p className="text-xs font-bold text-[#4b2025]">{booking.bookingNumber || `Booking ${index + 1}`}</p>
                                                <span className="rounded-full bg-[#f7f0e6] px-2.5 py-1 text-[9px] font-bold text-[#785a34]">{booking.bookingStatus || "PENDING"}</span>
                                              </div>
                                              <div className="mt-2 grid grid-cols-1 gap-2 text-[10px] sm:grid-cols-2">
                                                <p className="text-[#89776b]">Date <strong className="mt-0.5 block text-[#4b2025]">{booking.bookingDate ? new Date(`${booking.bookingDate}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}</strong></p>
                                                <p className="text-[#89776b]">Amount <strong className="mt-0.5 block text-[#4b2025]">₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}</strong></p>
                                              </div>
                                              {booking.devoteeName && <p className="mt-2 text-[10px] text-[#89776b]">Devotee <strong className="text-[#4b2025]">{booking.devoteeName}</strong></p>}
                                            </div>
                                          ))}
                                        </div>
                                      ) : <p className="rounded-xl bg-[#f7f0e6] p-3 text-xs text-[#806d63]">Booking details will appear here.</p>}
                                    </div>
                                    {rejected && order.adminRemarks && (
                                      <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs leading-5 text-rose-800"><strong>Administrator remarks:</strong> {order.adminRemarks}</div>
                                    )}
                                    {verified ? (
                                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800"><strong>Booking successful.</strong> Your payment is verified and your pooja booking is confirmed. Please check your registered email for the confirmation message and PDF receipt.</div>
                                    ) : rejected ? (
                                      <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs leading-5 text-rose-800"><strong>Payment rejected.</strong> Please review the administrator remarks and submit valid payment proof.</div>
                                    ) : (
                                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900"><strong>Processing — Awaiting Verification.</strong> Your payment proof has been received. The booking will be confirmed after administrator verification.</div>
                                    )}
                                  </div>
                                  <div className="border-t border-[#eadfce] px-4 py-3 text-center text-[9px] font-semibold tracking-wide text-[#9a887a]">SRI AYYAPPA KSHETRAM · DEVOTEE ORDER DETAILS</div>
                                </article>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* DONATION HISTORY */}
              {activeSection === "donations" && (
                <section
                  id="donation-history"
                  className="scroll-mt-28 overflow-hidden rounded-2xl border border-[#eadfce] bg-[#fffdf9] shadow-[0_12px_40px_rgba(64,35,20,0.06)]"
                >
                  <div className="relative overflow-hidden bg-gradient-to-r from-[#3b1018] via-[#5b1823] to-[#7a2730] px-5 py-6 text-white sm:px-7">
                    <div className="pointer-events-none absolute -right-8 -top-16 h-48 w-48 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -right-1 -top-8 h-32 w-32 rounded-full border border-white/10" />
                    <div className="relative flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#e8c98e]">
                          Devotee Seva
                        </p>
                        <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-[28px]">
                          My Donations
                        </h2>
                        <p className="mt-1.5 max-w-md text-xs leading-5 text-white/70 sm:text-sm">
                          Your Annadhanam, Nithya Pooja, and temple seva contributions with verification status.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void loadDonations()}
                        disabled={donationsLoading}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white shadow-sm backdrop-blur transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <RefreshCw
                          size={14}
                          className={donationsLoading ? "animate-spin" : ""}
                        />
                        {donationsLoading ? "Refreshing..." : "Refresh donations"}
                      </button>
                    </div>

                    <div className="relative mt-5 grid grid-cols-3 gap-2 sm:max-w-lg sm:gap-3">
                      {[
                        { label: "Total donations", value: donations.length },
                        {
                          label: "Awaiting review",
                          value: donations.filter(
                            (d) =>
                              (d.paymentStatus || d.linkedPaymentStatus) ===
                              "PENDING_VERIFICATION",
                          ).length,
                        },
                        {
                          label: "Verified",
                          value: donations.filter(
                            (d) =>
                              (d.paymentStatus || d.linkedPaymentStatus) ===
                              "VERIFIED",
                          ).length,
                        },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className="rounded-xl border border-white/10 bg-white/[0.08] px-3 py-2.5 backdrop-blur"
                        >
                          <p className="text-xl font-bold tabular-nums sm:text-2xl">
                            {stat.value}
                          </p>
                          <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-white/65 sm:text-[10px]">
                            {stat.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 sm:p-6">
                    {donationsError && (
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        <span>{donationsError}</span>
                        <button
                          type="button"
                          onClick={() => void loadDonations()}
                          className="cursor-pointer text-xs font-bold underline"
                        >
                          Try again
                        </button>
                      </div>
                    )}

                    {donationsLoading && donations.length === 0 ? (
                      <div className="flex min-h-52 flex-col items-center justify-center text-center">
                        <Loader2
                          size={28}
                          className="animate-spin text-[#8a2935]"
                        />
                        <p className="mt-3 text-sm font-semibold text-primary">
                          Loading your donations...
                        </p>
                        <p className="mt-1 text-xs text-on-surface-variant">
                          Fetching your contribution records and verification status.
                        </p>
                      </div>
                    ) : donations.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-[#dfd1bf] bg-[#fcf8f1] px-5 py-12 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f1e6d6] text-[#762631]">
                          <Heart size={24} />
                        </div>
                        <h4 className="mt-4 text-base font-bold text-[#45151d]">
                          No donations found yet
                        </h4>
                        <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-[#806d63]">
                          When you make a donation using your registered email, your contribution details and verification updates will appear here.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4">
                        {donations.map((donation) => {
                          const effectiveStatus =
                            donation.paymentStatus ||
                            donation.linkedPaymentStatus ||
                            "PENDING_VERIFICATION";
                          const isVerified = effectiveStatus === "VERIFIED";
                          const isRejected = effectiveStatus === "REJECTED";
                          const statusLabel =
                            formatDonationStatus(effectiveStatus);
                          const statusClasses = isVerified
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : isRejected
                              ? "border-rose-200 bg-rose-50 text-rose-800"
                              : "border-amber-200 bg-amber-50 text-amber-900";
                          const StatusIcon = isVerified
                            ? CheckCircle2
                            : isRejected
                              ? XCircle
                              : Clock;

                          const donationDate = donation.createdAt
                            ? new Date(donation.createdAt).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                },
                              )
                            : "—";

                          const verifiedDate = donation.verifiedAt
                            ? new Date(donation.verifiedAt).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                },
                              )
                            : null;

                          const paymentNumber =
                            donation.paymentNumber ||
                            donation.payment?.paymentNumber ||
                            "—";
                          const transactionId =
                            donation.transactionId ||
                            donation.payment?.transactionId ||
                            null;
                          const rejectionRemarks =
                            donation.adminRemarks ||
                            donation.payment?.adminRemarks ||
                            null;

                          return (
                            <article
                              key={donation.documentId}
                              className="overflow-hidden rounded-2xl border border-[#e9ddcc] bg-white shadow-[0_6px_22px_rgba(66,35,20,0.06)] transition hover:border-[#d8c3a5]"
                            >
                              {/* Top Bar */}
                              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#f0e6d8] bg-gradient-to-br from-[#fffaf1] via-[#fffdf9] to-[#f7eee0] px-4 py-4 sm:px-5">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-md bg-[#f3e8d8] px-2.5 py-0.5 text-[11px] font-bold text-[#5b1823]">
                                      {formatDonationPurpose(
                                        donation.donationType,
                                      )}
                                    </span>
                                    <span className="text-xs text-[#8b776a]">
                                      {donationDate}
                                    </span>
                                  </div>
                                  <p className="mt-2 break-all text-xs font-extrabold tracking-wide text-primary sm:text-sm">
                                    {donation.donationNumber}
                                  </p>
                                </div>

                                <div className="flex flex-col items-end gap-1.5">
                                  <p className="text-2xl font-extrabold tracking-tight text-[#45151d]">
                                    ₹
                                    {Number(
                                      donation.amount || 0,
                                    ).toLocaleString("en-IN")}
                                  </p>
                                  <span
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${statusClasses}`}
                                  >
                                    <StatusIcon size={13} />
                                    {statusLabel}
                                  </span>
                                </div>
                              </div>

                              {/* Details Grid */}
                              <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-3">
                                <div className="rounded-xl bg-[#faf6ef] p-3">
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9a7944]">
                                    Donor Name
                                  </p>
                                  <p className="mt-1 truncate text-xs font-bold text-[#4b2025]">
                                    {donation.donorName}
                                  </p>
                                </div>

                                <div className="rounded-xl bg-[#faf6ef] p-3">
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9a7944]">
                                    Payment Number
                                  </p>
                                  <p className="mt-1 break-all text-xs font-bold text-[#4b2025]">
                                    {paymentNumber}
                                  </p>
                                </div>

                                <div className="rounded-xl bg-[#faf6ef] p-3 sm:col-span-2 lg:col-span-1">
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9a7944]">
                                    UPI Transaction ID / UTR
                                  </p>
                                  <p className="mt-1 break-all text-xs font-bold text-[#4b2025]">
                                    {transactionId || "Screenshot submitted"}
                                  </p>
                                </div>

                                {verifiedDate && (
                                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 sm:col-span-2 lg:col-span-3">
                                    <p className="text-xs leading-5 text-emerald-900">
                                      <strong className="font-semibold">
                                        Verified on {verifiedDate}.
                                      </strong>{" "}
                                      Thank you for your contribution. Your official PDF receipt has been sent to{" "}
                                      <span className="font-semibold">
                                        {donation.email}
                                      </span>
                                      .
                                    </p>
                                  </div>
                                )}

                                {isRejected && rejectionRemarks && (
                                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 sm:col-span-2 lg:col-span-3">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-rose-800">
                                      Rejection Remarks
                                    </p>
                                    <p className="mt-1 text-xs leading-5 text-rose-900">
                                      {rejectionRemarks}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* =====================================================
     AUTH VIEWS (LOGIN / REGISTER / FORGOT / RESET)
  ===================================================== */
  return (
    <main
      className={
        modal
          ? "fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#1b090b]/65 p-2 backdrop-blur-sm sm:p-5"
          : "flex min-h-screen items-center bg-surface px-3 pt-24 pb-10 sm:px-6 sm:pt-28 sm:pb-16 lg:px-8"
      }
      onMouseDown={(event) => {
        if (modal && event.target === event.currentTarget) onClose?.();
      }}
    >
      {renderToastNotification()}
      <div
        role={modal ? "dialog" : undefined}
        aria-modal={modal ? true : undefined}
        aria-labelledby="sak-auth-title"
        className={`relative mx-auto grid w-full ${
          modal
            ? "my-auto max-h-[min(94dvh,900px)] max-w-4xl grid-cols-1 overflow-y-auto rounded-2xl"
            : "max-w-5xl overflow-hidden rounded-2xl"
        } border border-outline-variant/60 bg-surface-container-lowest shadow-[0_18px_50px_rgba(70,0,8,0.18)] lg:grid-cols-12`}
      >
        {modal && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login popup"
            className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white text-primary shadow-md transition hover:bg-amber-50"
          >
            <X size={19} />
          </button>
        )}
        {/* LEFT INFO PANEL */}
        <div className="hidden flex-col justify-between bg-primary p-10 text-white lg:col-span-5 lg:flex">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 text-secondary-fixed-dim">
              <ShieldCheck size={24} />
            </div>

            <p className="font-label-md mt-8 uppercase text-secondary-fixed-dim">
              Sri Ayyappa Kshetram
            </p>

            <h1 className="font-headline-lg mt-3 text-white">
              Devotee Portal
            </h1>

            <p className="font-body-sm mt-4 text-white/80">
              Sign in to book poojas online, manage your booking cart, and keep
              your family details ready for sankalpam.
            </p>
          </div>

          <div className="border-t border-white/15 pt-5 text-xs text-white/65">
            Est. 1973 &bull; C.P.W.D Quarters, K.K. Nagar, Chennai
          </div>
        </div>

        {/* RIGHT FORM PANEL */}
        <div className={`min-w-0 p-4 pt-14 sm:p-7 lg:col-span-7 lg:p-10 ${modal ? "sm:pt-10" : ""}`}>
          {view !== "login" && (
            <button
              type="button"
              onClick={() => {
                clearMessages();
                setView("login");
              }}
              className="mb-5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-primary-container hover:text-secondary"
            >
              <ArrowLeft size={15} />
              Back to Login
            </button>
          )}

          <p className="font-label-md uppercase text-secondary">
            Devotee Account
          </p>

          <h2 id="sak-auth-title" className="font-headline-md mt-2 text-primary">
            {view === "login" && "Sign In"}
            {view === "register" && "Create Account"}
            {view === "forgot" && "Forgot Password"}
            {view === "reset" && "Reset Password"}
          </h2>

          <p className="font-body-sm mt-1.5 text-on-surface-variant">
            {view === "login" &&
              "Enter your email. We will check whether you already have a devotee account."}
            {view === "register" &&
              "Register your devotee account to book poojas online."}
            {view === "forgot" &&
              "Enter your registered email to receive a password reset link."}
            {view === "reset" && "Create a new password for your account."}
          </p>

          {message && (
            <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              {message}
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {view === "login" && (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              {renderInput(
                "Email Address",
                <Mail size={16} />,
                loginForm.email,
                (value) => setLoginForm((prev) => ({ ...prev, email: value })),
                "email",
                "Enter your registered email",
              )}

              {renderPasswordInput("Password", loginForm.password, (value) =>
                setLoginForm((prev) => ({ ...prev, password: value })),
              )}

              <div className="text-right">
                <button
                  type="button"
                  onClick={() => {
                    clearMessages();
                    // Carry the email entered on the login form into Forgot Password.
                    setForgotEmail(loginForm.email.trim().toLowerCase());
                    setView("forgot");
                  }}
                  className="cursor-pointer text-xs font-semibold text-secondary hover:text-primary"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={primaryButton}
              >
                {loading ? "Signing In..." : "Sign In"}
              </button>

              <p className="pt-1 text-center text-sm text-on-surface-variant">
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    clearMessages();
                    setView("register");
                  }}
                  className="cursor-pointer font-semibold text-primary-container hover:underline"
                >
                  Register
                </button>
              </p>
            </form>
          )}

          {view === "register" && (
            <form onSubmit={handleRegister} className="mt-6 space-y-4">
              {renderInput(
                "Full Name",
                <UserRound size={16} />,
                registerForm.fullName,
                (value) =>
                  setRegisterForm((prev) => ({ ...prev, fullName: value })),
                "text",
                "Enter your full name",
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {renderInput(
                  "Email Address",
                  <Mail size={16} />,
                  registerForm.email,
                  (value) =>
                    setRegisterForm((prev) => ({ ...prev, email: value })),
                  "email",
                  "Enter your email",
                )}

                {renderInput(
                  "Mobile Number",
                  <Phone size={16} />,
                  registerForm.phoneNumber,
                  (value) =>
                    setRegisterForm((prev) => ({
                      ...prev,
                      phoneNumber: value,
                    })),
                  "tel",
                  "Enter mobile number",
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {renderPasswordInput(
                  "Password",
                  registerForm.password,
                  (value) =>
                    setRegisterForm((prev) => ({ ...prev, password: value })),
                )}

                {renderPasswordInput(
                  "Confirm Password",
                  registerForm.confirmPassword,
                  (value) =>
                    setRegisterForm((prev) => ({
                      ...prev,
                      confirmPassword: value,
                    })),
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className={primaryButton}
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>

              <p className="pt-1 text-center text-sm text-on-surface-variant">
                Already registered?{" "}
                <button
                  type="button"
                  onClick={() => {
                    clearMessages();
                    setView("login");
                  }}
                  className="cursor-pointer font-semibold text-primary-container hover:underline"
                >
                  Sign In
                </button>
              </p>
            </form>
          )}

          {view === "forgot" && (
            <form onSubmit={handleForgotPassword} className="mt-6 space-y-4">
              {renderInput(
                "Registered Email",
                <Mail size={16} />,
                forgotEmail,
                setForgotEmail,
                "email",
                "Enter your registered email",
              )}

              <button
                type="submit"
                disabled={loading}
                className={primaryButton}
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>
          )}

          {view === "reset" && (
            <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
              {renderPasswordInput(
                "New Password",
                resetForm.password,
                (value) =>
                  setResetForm((prev) => ({ ...prev, password: value })),
              )}

              {renderPasswordInput(
                "Confirm New Password",
                resetForm.confirmPassword,
                (value) =>
                  setResetForm((prev) => ({
                    ...prev,
                    confirmPassword: value,
                  })),
              )}

              <button
                type="submit"
                disabled={loading}
                className={primaryButton}
              >
                {loading ? "Updating..." : "Reset Password"}
              </button>
            </form>
          )}

          {modal && (
            <button
              type="button"
              onClick={onClose}
              className="mt-5 min-h-11 w-full cursor-pointer rounded-xl border border-outline-variant px-5 py-3 text-sm font-semibold text-primary transition hover:bg-surface-container-low"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-lg border border-outline-variant/40 bg-surface p-3.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-container text-primary-container">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
          {label}
        </p>
        <p className="mt-0.5 break-words text-sm font-semibold text-primary">
          {value}
        </p>
      </div>
    </div>
  );
}