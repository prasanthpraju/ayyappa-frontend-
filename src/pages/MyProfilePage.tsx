import { FormEvent, useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CalendarDays,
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
  ShieldCheck,
  UserRound,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:1337/api"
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

export function MyProfilePage() {
  const [view, setView] = useState<AuthView>("login");
  const [customer, setCustomer] = useState<Customer | null>(null);

  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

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

  const [resetForm, setResetForm] = useState({
    password: "",
    confirmPassword: "",
  });

  const [profileForm, setProfileForm] = useState({
    fullName: "",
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

      setProfileForm({
        fullName: result.customer.fullName || "",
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

  useEffect(() => {
    const token = getResetToken();
    if (token) {
      setView("reset");
    }
    void loadProfile();
  }, []);

  const clearMessages = () => {
    setMessage("");
    setError("");
  };

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      const result = await apiRequest<{
        success: boolean;
        customer: Customer;
      }>("/customers/login", {
        method: "POST",
        body: JSON.stringify(loginForm),
      });

      localStorage.setItem(CUSTOMER_ID_KEY, String(result.customer.id));
      setCustomer(result.customer);

      setProfileForm({
        fullName: result.customer.fullName,
        phoneNumber: result.customer.phoneNumber,
        address: result.customer.address || "",
      });

      setMessage("Login successful. Welcome!");

      const returnTo = sessionStorage.getItem("sak_auth_return_to");
      if (
        returnTo &&
        ["#online-booking", "#booking-cart"].includes(returnTo)
      ) {
        sessionStorage.removeItem("sak_auth_return_to");
        window.location.hash = returnTo;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to login");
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
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (event: FormEvent) => {
    event.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      const result = await apiRequest<{
        success: boolean;
        message: string;
      }>("/customers/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: forgotEmail }),
      });

      setMessage(result.message);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send reset email",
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

  const handleUpdateProfile = async (event: FormEvent) => {
    event.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      const result = await apiRequest<{
        success: boolean;
        customer: Customer;
      }>("/customers/me", {
        method: "PUT",
        body: JSON.stringify(profileForm),
      });

      setCustomer(result.customer);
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
      setEditing(false);
      setView("login");
      setMessage("You have been logged out successfully.");
      setError("");
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-outline-variant/80 bg-white py-2.5 pl-10 pr-4 text-sm text-on-surface outline-none transition placeholder:text-on-surface-variant/60 focus:border-secondary focus:ring-2 focus:ring-secondary-fixed-dim/30";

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
      <main className="flex min-h-screen items-center justify-center bg-surface px-4 pt-24">
        <div className="flex flex-col items-center text-center">
          <Loader2 size={30} className="animate-spin text-primary-container" />
          <p className="mt-3 text-sm font-semibold text-primary">
            Loading your profile...
          </p>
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
                    setEditing(false);
                    clearMessages();
                  }}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                    !editing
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

                  {!editing && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(true);
                        clearMessages();
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:border-secondary-fixed-dim hover:bg-surface-container-low"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>
                  )}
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

                    <div>
                      <label className={labelClass}>Email Address</label>
                      <div className="relative">
                        <Mail
                          size={16}
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary"
                        />
                        <input
                          value={customer.email}
                          disabled
                          className={`${inputClass} cursor-not-allowed bg-surface-container/60 text-on-surface-variant`}
                        />
                      </div>
                      <p className="mt-1 text-xs text-on-surface-variant">
                        Email address cannot be changed directly.
                      </p>
                    </div>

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
                        onClick={() => setEditing(false)}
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

              {/* HISTORY CARDS */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container text-primary-container">
                      <CalendarDays size={19} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-primary">
                        Booking History
                      </h3>
                      <p className="text-xs text-secondary">Coming soon</p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-on-surface-variant">
                    Your confirmed pooja bookings will appear here once booking
                    history is connected.
                  </p>
                </div>

                <div className="rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container text-primary-container">
                      <Heart size={19} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-primary">
                        Donation History
                      </h3>
                      <p className="text-xs text-secondary">Coming soon</p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-on-surface-variant">
                    Your Annadanam and Seva receipts will appear here once
                    donation tracking is connected.
                  </p>
                </div>
              </div>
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
    <main className="flex min-h-screen items-center bg-surface px-4 pt-24 pb-16 sm:px-6 sm:pt-28 lg:px-8">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-2xl border border-outline-variant/60 bg-surface-container-lowest shadow-[0_18px_50px_rgba(70,0,8,0.08)] lg:grid-cols-12">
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
        <div className="p-6 sm:p-9 lg:col-span-7 lg:p-10">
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

          <h2 className="font-headline-md mt-2 text-primary">
            {view === "login" && "Sign In"}
            {view === "register" && "Create Account"}
            {view === "forgot" && "Forgot Password"}
            {view === "reset" && "Reset Password"}
          </h2>

          <p className="font-body-sm mt-1.5 text-on-surface-variant">
            {view === "login" && "Sign in to continue your temple services."}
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