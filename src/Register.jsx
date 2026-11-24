import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { loginWithGoogle, sendOtp, verifyOtp } from "./api/authApi";
import { registerUser } from "./api/userApi";
import useCurrentUser from "./hooks/useCurrentUser";
import AccountLayout from "./AccountLayout";
import { InlineAccountProgress } from "./components/AccountProgress";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "Kunal Kumar Soni",
    email: "kunalkumarsoni82@gmail.com",
    password: "ffff",
  });
  const [serverError, setServerError] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [pendingLabel, setPendingLabel] = useState("");
  const [countdown, setCountdown] = useState(0);

  const navigate = useNavigate();
  const { user, isLoading } = useCurrentUser();
  const loadingLabel = isLoading ? "Checking your session…" : user ? "Opening your workspace…" : pendingLabel;
  const otpPending = isSending || isVerifying;

  useEffect(() => {
    if (user) navigate("/dashboard", { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "email") {
      setServerError("");
      setOtpError("");
      setOtpSent(false);
      setOtpVerified(false);
      setOtp("");
      setCountdown(0);
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSendOtp = async () => {
    if (!formData.email) return setOtpError("Please enter your email first.");
    try {
      setIsSending(true);
      await sendOtp(formData.email);
      setOtpVerified(false);
      setOtp("");
      setOtpSent(true);
      setCountdown(60);
      setOtpError("");
    } catch (err) {
      setOtpError(err.response?.data?.error || "Failed to send OTP.");
    } finally {
      setIsSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) return setOtpError("Please enter OTP.");
    try {
      setIsVerifying(true);
      await verifyOtp(formData.email, otp);
      setOtpVerified(true);
      setOtpError("");
    } catch (err) {
      setOtpError(err.response?.data?.error || "Invalid or expired OTP.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loadingLabel || otpPending) return;
    if (!otpVerified) return setOtpError("Please verify your email with OTP.");
    setPendingLabel("Creating your account…");
    setServerError("");
    try {
      await registerUser({ ...formData, otp });
      await navigate("/login", { replace: true, state: { accountCreated: true } });
    } catch (err) {
      const error = err.response?.data?.error;
      const message = error && typeof error === "object" ? Object.values(error).flat().join(" ") : error;
      setServerError(message || "Could not create your account. Please try again.");
      setPendingLabel("");
    }
  };

  const handleGoogleSignIn = async ({ credential }) => {
    if (loadingLabel) return;
    setPendingLabel("Signing in with Google…");
    setServerError("");
    try {
      const data = await loginWithGoogle(credential);
      if (data.error) throw new Error(data.error);
      await navigate("/dashboard");
    } catch (err) {
      setServerError(err.response?.data?.error || err.message || "Google sign-in failed. Please try again.");
      setPendingLabel("");
    }
  };

  return (
    <AccountLayout loadingLabel={loadingLabel} title="Create your account.">
      <form className="flex flex-col" onSubmit={handleSubmit}>
        <div className="relative mb-3">
          <label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-[#183d32]">
            Name
          </label>
          <input
            type="text"
            id="name"
            autoComplete="name"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="w-full rounded-sm bg-[#fffcf6] border border-[#b7b7a8] px-3 py-3 text-sm outline-none transition focus:ring-4 focus:ring-blue-100"
          />
        </div>

        <div className="relative mb-3">
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-[#183d32]">
            Email
          </label>
          <div className="relative">
            <input
              type="email"
              id="email"
              autoComplete="email"
              name="email"
              required
              readOnly={otpPending}
              value={formData.email}
              onChange={handleChange}
              className={`w-full rounded-sm bg-[#fffcf6] border border-[#b7b7a8] px-3 py-3 pr-24 text-sm outline-none transition ${serverError ? "" : "focus:ring-4 focus:ring-blue-100"}`}
            />
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={otpPending || countdown > 0}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-blue-600 px-2 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-default"
            >
              {isSending ? <InlineAccountProgress>Sending</InlineAccountProgress> : countdown > 0 ? `${countdown}s` : "Send OTP"}
            </button>
          </div>
          {serverError && (
            <span role="alert" className="mt-1.5 block text-xs font-medium text-rose-600">{serverError}</span>
          )}
        </div>

        {otpError && !otpSent && (
          <p role="alert" className="mb-3 text-xs text-rose-600">
            {otpError}
          </p>
        )}
        {otpSent && (
          <div className="relative mb-3">
            <label htmlFor="otp" className="mb-1.5 block text-sm font-semibold text-[#183d32]">
              Enter OTP
            </label>
            <div className="relative">
              <input
                type="text"
                id="otp"
                autoComplete="one-time-code"
                maxLength={4}
                readOnly={otpPending || otpVerified}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full rounded-sm bg-[#fffcf6] border border-[#b7b7a8] px-3 py-3 pr-24 text-sm outline-none transition focus:ring-4 focus:ring-blue-100"
              />
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={otpPending || otpVerified}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-blue-600 px-2 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-default"
              >
                {isVerifying ? <InlineAccountProgress>Verifying</InlineAccountProgress> : otpVerified ? "Verified" : "Verify OTP"}
              </button>
            </div>
            {otpError && (
              <span className="mt-1.5 block text-xs font-medium text-rose-600">{otpError}</span>
            )}
          </div>
        )}

        <div className="relative mb-3">
          <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-[#183d32]">
            Password
          </label>
          <input
            type="password"
            id="password"
            autoComplete="new-password"
            name="password"
            required
            value={formData.password}
            onChange={handleChange}
            className="w-full rounded-sm bg-[#fffcf6] border border-[#b7b7a8] px-3 py-3 text-sm outline-none transition focus:ring-4 focus:ring-blue-100"
          />
        </div>

        <button
          type="submit"
          className="mt-2 w-full rounded-sm bg-[#183d32] py-3 text-sm font-semibold text-white transition enabled:hover:bg-[#285943] disabled:cursor-default disabled:opacity-60"
          disabled={!otpVerified || otpPending || Boolean(loadingLabel)}
        >
          Register
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700">
          Login
        </Link>
      </p>

      <div className="relative my-6 text-center">
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#cbc8b7]"></div>
        <span className="relative bg-[#f7f4eb] px-3 text-xs font-medium text-[#5e665b]">
          or continue with
        </span>
      </div>

      <div className="flex min-h-10 justify-center">
        {!loadingLabel && (
          <GoogleLogin
            onSuccess={handleGoogleSignIn}
            onError={() => setServerError("Google sign-in failed. Please try again.")}
            theme="outline"
            text="continue_with"
            useOneTap
          />
        )}
      </div>
    </AccountLayout>
  );
};

export default Register;
