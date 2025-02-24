// SignUp.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
// import { auth } from "../firebase-config"; // Adjust path to your Firebase config
// import { createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, updateProfile } from "firebase/auth";
import Card from "../components/HomeUI/Card";
import CardContent from "../components/HomeUI/CardContent";
import Input from "../components/HomeUI/Input";
import Button from "../components/HomeUI/Button";
import Header from "../components/Header";
import { FcGoogle } from "react-icons/fc";

const SignUp = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false); // New state for checkbox
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Animation variants
  const formVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  // Prevent scrolling when component mounts
  // useEffect(() => {
  //   document.body.style.overflow = "hidden";
  //   return () => {
  //     document.body.style.overflow = "auto"; // Cleanup on unmount
  //   };
  // }, []);

  // Email/Password Sign-Up
  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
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
    } finally {
      setLoading(false);
    }
  };

  // Google Sign-Up
  const handleGoogleSignUp = async () => {
    setLoading(true);
    setError("");
    const provider = new GoogleAuthProvider();

    try {
      // Optionally prompt for terms agreement here too (via a modal if desired)
      await signInWithPopup(auth, provider);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Failed to sign up with Google.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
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
                      className="text-teal-700  hover:underline font-medium"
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
                  disabled={loading || !agreeToTerms} // Disable if terms not agreed
                  className={`w-full py-3 text-lg font-semibold text-white bg-[#003F51] rounded-lg hover:bg-[#084757] transition-colors duration-200 shadow-md ${
                    loading || !agreeToTerms
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                >
                  {loading ? "Signing Up..." : "Sign Up"}
                </Button>
              </form>

              {/* Google Sign-Up Button */}
              <div className="mt-6">
                <Button
                  onClick={handleGoogleSignUp}
                  disabled={loading}
                  className={`w-full py-3 text-lg font-semibold text-gray-800 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors duration-200 shadow-md flex items-center justify-center gap-2 ${
                    loading ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  <FcGoogle size={24} />
                  {loading ? "Processing..." : "Sign Up with Google"}
                </Button>
              </div>

              {/* Sign In Link */}
              <p className="text-center text-sm text-gray-600 mt-6">
                Already have an account?{" "}
                <Link
                  to="/signin"
                  className="text-teal-700  hover:underline font-medium"
                >
                  Sign In
                </Link>
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </>
  );
};

export default SignUp;
