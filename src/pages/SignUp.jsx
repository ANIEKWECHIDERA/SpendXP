// src/pages/SignUp.jsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase-config";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import Card from "../components/HomeUI/Card";
import CardContent from "../components/HomeUI/CardContent";
import Input from "../components/HomeUI/Input";
import Button from "../components/HomeUI/Button";
import Header from "../components/Header";
import { BusyOverlay } from "../components/ui/spinner";
import { FcGoogle } from "react-icons/fc";

const SignUp = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [error, setError] = useState("");
  const [loadingAction, setLoadingAction] = useState("");
  const navigate = useNavigate();
  const isLoading = loadingAction !== "";

  // Animation variants
  const formVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  // Email/Password Sign-Up
  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoadingAction("email");
    setError("");

    try {
      if (!agreeToTerms) {
        throw new Error(
          "You must agree to the Terms and Conditions to sign up."
        );
      }
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      await updateProfile(userCredential.user, { displayName: fullName });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Failed to create account. Please try again.");
      console.error("Sign-up error:", err); // Log for debugging
    } finally {
      setLoadingAction("");
    }
  };

  // Google Sign-Up
  const handleGoogleSignUp = async () => {
    setLoadingAction("google");
    setError("");
    const provider = new GoogleAuthProvider();

    try {
      await signInWithPopup(auth, provider);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.message || "Failed to sign up with Google. Please try again."
      );
      // console.error("Google sign-up error:", err);
    } finally {
      setLoadingAction("");
    }
  };

  return (
    <>
      <div inert={isLoading ? true : undefined} aria-busy={isLoading}>
      <Header />
      <div className="my-10 bg-gray-50 flex items-center justify-center py-12 px-4 overflow-hidden">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={formVariants}
          className="w-full max-w-md"
        >
          <Card className="sm:p-8 ">
            <h2 className="text-3xl font-bold text-center text-[#003F51] mb-6">
              Create Your SpendXP Account
            </h2>
            <CardContent>
              <form onSubmit={handleSignUp} className="space-y-6">
                <div>
                  <Input
                    type="text"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#003F51] text-gray-800"
                    required
                  />
                </div>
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
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={agreeToTerms}
                    onChange={(e) => setAgreeToTerms(e.target.checked)}
                    className="h-4 w-4 text-[#003F51] border-gray-300 rounded focus:ring-[#003F51]"
                    required
                  />
                  <label htmlFor="terms" className="text-sm text-gray-600">
                    I agree to the{" "}
                    <Link
                      to="/terms"
                      className="text-teal-700 hover:underline font-medium"
                    >
                      Terms and Conditions
                    </Link>
                  </label>
                </div>
                {error && (
                  <p className="text-red-500 text-sm text-center">{error}</p>
                )}
                <Button
                  type="submit"
                  disabled={isLoading || !agreeToTerms}
                  className={`w-full py-3 text-lg font-semibold text-white bg-[#003F51] rounded-lg hover:bg-[#084757] transition-colors duration-200 shadow-md ${
                    isLoading || !agreeToTerms
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                >
                  {loadingAction === "email" ? "Signing Up..." : "Sign Up"}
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
                  onClick={handleGoogleSignUp}
                  disabled={isLoading || !agreeToTerms}
                  className={`w-full py-3 text-lg font-semibold text-gray-800 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors duration-200 shadow-md flex items-center justify-center gap-2 ${
                    isLoading || !agreeToTerms
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                >
                  <FcGoogle size={24} />
                  {loadingAction === "google"
                    ? "Connecting to Google..."
                    : "Continue with Google"}
                </Button>
              </div>

              {/* Sign In Link */}
              <p className="text-center text-sm text-gray-600 mt-6">
                Already have an account?{" "}
                <Link
                  to="/signin"
                  className="text-teal-700 hover:underline font-medium"
                >
                  Sign In
                </Link>
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
      </div>
      {isLoading && <BusyOverlay label={loadingAction === "google" ? "Connecting to Google..." : "Creating your account..."} />}
    </>
  );
};

export default SignUp;
