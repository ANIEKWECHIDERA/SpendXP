import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase-config";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import Card from "../components/HomeUI/Card";
import CardContent from "../components/HomeUI/CardContent";
import Input from "../components/HomeUI/Input";
import Button from "../components/HomeUI/Button";
import Header from "../components/Header";
import { BusyOverlay } from "../components/ui/spinner";
import { FcGoogle } from "react-icons/fc";

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loadingAction, setLoadingAction] = useState("");
  const navigate = useNavigate();
  const isLoading = loadingAction !== "";

  // Animation variants
  const formVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  // Email/Password Sign-In
  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoadingAction("email");
    setError("");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/dashboard"); // Redirect to dashboard on success
    } catch (err) {
      setError(
        err.message || "Failed to sign in. Please check your credentials."
      );
      console.error("Sign-in error:", err); // Log for debugging
    } finally {
      setLoadingAction("");
    }
  };

  // Google Sign-In
  const handleGoogleSignIn = async () => {
    setLoadingAction("google");
    setError("");
    const provider = new GoogleAuthProvider();

    try {
      await signInWithPopup(auth, provider);
      navigate("/dashboard"); // Redirect to dashboard on success
    } catch (err) {
      setError(
        err.message || "Failed to sign in with Google. Please try again."
      );
      console.error("Google sign-in error:", err); // Log for debugging
    } finally {
      setLoadingAction("");
    }
  };

  return (
    <>
      <div inert={isLoading ? true : undefined} aria-busy={isLoading}>
      <Header />
      <div className="bg-gray-50">
        <div className="my-10 flex items-center justify-center py-12 px-4">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={formVariants}
            className="w-full max-w-md"
          >
            <Card className="sm:p-8">
              <h2 className="text-3xl font-bold text-center text-[#003F51] mb-6">
                Sign In to SpendXP
              </h2>
              <CardContent>
                <form onSubmit={handleSignIn} className="space-y-6">
                  <div>
                    <Input
                      type="email"
                      placeholder="Email Address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#003F51] text-gray-800"
                      required
                    />
                  </div>
                  <div>
                    <Input
                      type="password"
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#003F51] text-gray-800"
                      required
                    />
                  </div>
                  {error && (
                    <p className="text-red-500 text-sm text-center">{error}</p>
                  )}
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full py-3 text-lg font-semibold text-white bg-[#003F51] rounded-lg hover:bg-[#084757] transition-colors duration-200 shadow-md ${
                      isLoading ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {loadingAction === "email" ? "Signing In..." : "Sign In"}
                  </Button>
                </form>

                <div className="mt-6 flex items-center gap-3">
                  <div className="h-px flex-1 bg-gray-200" />
                  <span className="text-xs font-medium uppercase tracking-[0.2em] text-gray-400">
                    or
                  </span>
                  <div className="h-px flex-1 bg-gray-200" />
                </div>

                <div className="mt-6">
                  <Button
                    onClick={handleGoogleSignIn}
                    disabled={isLoading}
                    className={`w-full py-3 text-lg font-semibold text-gray-800 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors duration-200 shadow-md flex items-center justify-center gap-2 ${
                      isLoading ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    <FcGoogle size={24} />
                    {loadingAction === "google"
                      ? "Connecting to Google..."
                      : "Continue with Google"}
                  </Button>
                </div>

                {/* Signup Link */}
                <p className="text-center text-sm text-gray-600 mt-6">
                  Don’t have an account?{" "}
                  <Link
                    to="/signup"
                    className="text-teal-700 hover:underline font-medium"
                  >
                    Sign Up
                  </Link>
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
      </div>
      {isLoading && <BusyOverlay label={loadingAction === "google" ? "Connecting to Google..." : "Signing in..."} />}
    </>
  );
};

export default SignIn;
