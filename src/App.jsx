/* eslint-disable react/prop-types */
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "./firebase-config";
import Home from "./pages/Home";
import AnalyticsPage from "./pages/AnalyticsPage";
// import AuthenticationPage from "./pages/AuthenticationPage";
import Dashboard from "./pages/Dashboard";
import CreateExpense from "./pages/CreateExpense";
import SettingsPage from "./pages/SettingsPage";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import AboutUs from "./pages/AboutUs";
import { SettingsProvider } from "./Context/CurrencyContext";
import NotificationManager from "./components/NotificationManager";
import GlobalCalculator from "./components/GlobalCalculator";
import FeedbackHost from "./components/ui/feedback-host";
import { Spinner } from "./components/ui/spinner";
import WealthPage from "./pages/WealthPage";

const ProtectedRoute = ({ children }) => {
  const [user, loading] = useAuthState(auth);
  if (loading) return <div role="status" className="flex h-screen items-center justify-center text-[#003F51]"><Spinner /><span className="sr-only">Loading...</span></div>;
  return user ? children : <Navigate to="/signin" />;
};

const PublicRoute = ({ children }) => {
  const [user, loading] = useAuthState(auth);
  if (loading) return <div role="status" className="flex h-screen items-center justify-center text-[#003F51]"><Spinner /><span className="sr-only">Loading...</span></div>;
  return user ? <Navigate to="/dashboard" /> : children; // Redirect signed-in users to dashboard
};

const App = () => {
  return (
    <SettingsProvider>
      <FeedbackHost />
      <NotificationManager />
      <Router>
        <Routes>
          <Route path="/wealth" element={<ProtectedRoute><WealthPage /></ProtectedRoute>} />
          <Route path="/" element={<Home />} />
          <Route
            path="/signin"
            element={
              <PublicRoute>
                <SignIn />
              </PublicRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicRoute>
                <SignUp />
              </PublicRoute>
            }
          />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/about" element={<AboutUs />} />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <AnalyticsPage />
              </ProtectedRoute>
            }
          />
          {/* <Route
            path="/auth"
            element={<ProtectedRoute><AuthenticationPage /></ProtectedRoute>}
          /> */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/input"
            element={
              <ProtectedRoute>
                <CreateExpense />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
        </Routes>
        <GlobalCalculator />
      </Router>
    </SettingsProvider>
  );
};

export default App;
