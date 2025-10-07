import { useState } from "react";
import { signIn } from "../services/authService";

interface LoginProps {
  onToggleForm: () => void;
}

export const Login = ({ onToggleForm }: LoginProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signIn(email, password);
    } catch (err: any) {
      setError(err.message || "Failed to sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="max-w-md relative flex flex-col p-6 rounded-lg bg-white dark:bg-gray-800 shadow-lg w-full">
        {/* Title */}
        <div className="text-2xl font-bold mb-2 text-gray-900 dark:text-white text-center">
          Welcome back! <span className="text-[#7747ff]"><br></br>Expense Buddy</span>
        </div>
        <div className="text-sm font-normal mb-4 text-center text-gray-600 dark:text-gray-300">
          Log in to your account
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-600 rounded-lg text-sm text-center">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Email */}
          <div className="block relative">
            <label
              htmlFor="email"
              className="block text-gray-600 dark:text-gray-300 text-sm font-medium mb-2"
            >
              Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="rounded border border-gray-300 dark:border-gray-600 text-sm w-full h-11 px-3 text-black dark:text-white bg-white dark:bg-gray-700 outline-none focus:ring-2 focus:ring-[#7747ff] ring-offset-2"
              placeholder="you@example.com"
            />
          </div>

          {/* Password */}
          <div className="block relative">
            <label
              htmlFor="password"
              className="block text-gray-600 dark:text-gray-300 text-sm font-medium mb-2"
            >
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="rounded border border-gray-300 dark:border-gray-600 text-sm w-full h-11 px-3 text-black dark:text-white bg-white dark:bg-gray-700 outline-none focus:ring-2 focus:ring-[#7747ff] ring-offset-2"
              placeholder="Enter your password"
            />
          </div>

          {/* Forgot Password */}
          <div className="text-right">
            <a href="#" className="text-sm text-[#7747ff] hover:underline">
              Forgot your password?
            </a>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="bg-[#7747ff] w-max m-auto px-6 py-2 rounded text-white text-sm font-medium hover:bg-[#5e2ee6] transition disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Submit"}
          </button>
        </form>

        {/* Sign Up */}
        <div className="text-sm text-center mt-6 text-gray-600 dark:text-gray-400">
          Don’t have an account yet?{" "}
          <button
            onClick={onToggleForm}
            className="text-[#7747ff] hover:underline font-medium"
          >
            Sign up for free!
          </button>
        </div>
      </div>
    </div>
  );
};
