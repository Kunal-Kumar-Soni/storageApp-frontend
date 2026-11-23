import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { loginWithGoogle } from "./api/authApi";
import { loginUser } from "./api/userApi";
import useCurrentUser from "./hooks/useCurrentUser";
import AccountLayout from "./AccountLayout";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "kunalkumarsoni82@gmail.com",
    password: "ffff",
  });
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { user, isLoading } = useCurrentUser();

  useEffect(() => {
    if (user) navigate("/drive", { replace: true });
  }, [user, navigate]);

  if (isLoading || user) return <div className="min-h-screen bg-slate-50" />;

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (serverError) setServerError("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const data = await loginUser(formData);
      if (data.error) setServerError(data.error);
      else navigate("/drive");
    } catch (err) {
      console.error("Login error:", err);
      setServerError(err.response?.data?.error || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasError = Boolean(serverError);

  return (
    <AccountLayout title="Welcome back.">
      <form className="flex flex-col" onSubmit={handleSubmit}>
        <div className="relative mb-3">
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-[#183d32]">
            Email
          </label>
          <input
            id="email"
            autoComplete="email"
            name="email"
            type="email"
            required
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            className={`w-full rounded-sm bg-[#fffcf6] border border-[#b7b7a8] px-3 py-3 text-sm outline-none transition ${hasError ? "ring-4 ring-rose-50" : "focus:ring-4 focus:ring-blue-100"}`}
          />
        </div>

        <div className="relative mb-3">
          <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-[#183d32]">
            Password
          </label>
          <input
            id="password"
            autoComplete="current-password"
            name="password"
            type="password"
            required
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            className={`w-full rounded-sm bg-[#fffcf6] border border-[#b7b7a8] px-3 py-3 text-sm outline-none transition ${hasError ? "ring-4 ring-rose-50" : "focus:ring-4 focus:ring-blue-100"}`}
          />
          {serverError && (
            <span className="mt-1.5 block text-xs font-medium text-rose-600">{serverError}</span>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full rounded-sm bg-[#183d32] py-3 text-sm font-semibold text-white transition enabled:hover:bg-[#285943] disabled:cursor-default"
        >
          {isSubmitting ? "Signing in…" : "Login"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Don't have an account?{" "}
        <Link className="font-semibold text-blue-600 hover:text-blue-700" to="/register">
          Register
        </Link>
      </p>

      <div className="relative my-6 text-center">
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#cbc8b7]"></div>
        <span className="relative bg-[#f7f4eb] px-3 text-xs font-medium text-[#5e665b]">
          or continue with
        </span>
      </div>

      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={async (credentialResponse) => {
            try {
              const data = await loginWithGoogle(credentialResponse.credential);
              if (!data.error) navigate("/drive");
            } catch (err) {
              console.error("Google login failed:", err);
            }
          }}
          onError={() => console.log("Login Failed")}
          theme="outline"
          text="continue_with"
          useOneTap
        />
      </div>
    </AccountLayout>
  );
};

export default Login;
