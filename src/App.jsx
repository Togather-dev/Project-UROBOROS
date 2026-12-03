import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Dashboard from "@/pages/Dashboard";
import Schedule from "@/pages/Schedule";
import ConfigurationCenter from "@/pages/ConfigurationCenter";
import Ministries from "@/pages/Ministries";
import Home from "@/pages/Home";
import MainLayout from "@/layouts/main-layout";
import Announcements from "@/pages/Announcements";
import Family from "@/pages/Family";
import Events from "@/pages/Events";
import PrivacyPolicy from "@/pages/privacy-policy-v2";

import RequireRole from "@/components/RequireRole";

import { ROLES, ALL_ROLES } from "@/constants/roles";
import ResetPassword from "./pages/ResetPassword";
import AcceptInvite from "./pages/AcceptInvite";
import SendFeedback from "./pages/SendFeedback";
import FeedBackSuccess from "./pages/FeedBackSuccess";
import Feedback from "./pages/Feedback";
import Consultation from "./pages/Consultation";
import Profile from "./pages/Profile";
import Poll from "./pages/Poll";
import PollList from "./pages/PollList";
import LicenseVerificationError from "./pages/LicenseVerificationError";
import LicenseVerificationSuccess from "./pages/LicenseVerificationSuccess";
import LicenseVerification from "./pages/LicenseVerification";
import ConfirmationForm from "./pages/ConfirmationForm";
import ConfirmationResults from "./pages/ConfirmationResults";
import Lyrics from "./pages/Lyrics";
import AddSong from "./pages/AddSong";
import CompleteProfile from "./pages/CompleteProfile";

const App = () => {
  return (
    // <Router basename="/portal">
    <Router>
      <Routes>
        {/* Unauthenticated Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/send-feedback" element={<SendFeedback />} />
        <Route path="/feedback/success" element={<FeedBackSuccess />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/accept-invite" element={<AcceptInvite />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/complete-profile" element={<CompleteProfile />} />

        <Route path="/verify-license" element={<LicenseVerification />} />
        <Route
          path="/license-verification-success"
          element={<LicenseVerificationSuccess />}
        />
        <Route
          path="/license-verification-error"
          element={<LicenseVerificationError />}
        />

        {/* Protected Routes */}
        <Route element={<MainLayout />}>
          {/* ========================================================= */}
          {/* Only Admin and Coordinator can access the routes below */}
          <Route
            element={<RequireRole roles={[ROLES.COORDINATOR, ROLES.ADMIN]} />}
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/poll" element={<Poll />} />
          </Route>
          {/* ========================================================= */}
          {/* Only admin can access the routes below */}
          <Route element={<RequireRole roles={[ROLES.ADMIN]} />}>
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/lyrics" element={<Lyrics />} />
            <Route path="/lyrics/add-song" element={<AddSong />} />
            <Route path="/lyrics/:id" element={<AddSong />} />
          </Route>
          {/* ========================================================= */}
          {/* Roles of Coordinator and Volunteer can access the routes below */}
          <Route
            element={
              <RequireRole
                roles={[ROLES.COORDINATOR, ROLES.VOLUNTEER, ROLES.ADMIN]}
              />
            }
          >
            {/* Add Route for OrganizedEvents */}
            <Route path="/schedule" element={<Schedule />} />
          </Route>
          {/* ========================================================= */}
          {/* All Roles Can Access Routes Below */}
          <Route element={<RequireRole roles={ALL_ROLES} />}>
            <Route path="/announcements" element={<Announcements />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/ministries" element={<Ministries />} />
            <Route path="/events" element={<Events />} />
            <Route path="/family" element={<Family />} />
            <Route path="/consultation" element={<Consultation />} />
            <Route path="/poll-list" element={<PollList />} />
            {/* Open to every role: each tab checks its own permission key,
                and the page shows "no access" when none apply. */}
            <Route path="/configuration" element={<ConfigurationCenter />} />
            {/* Requests was folded into Configuration. */}
            <Route
              path="/requests"
              element={<Navigate to="/configuration" replace />}
            />
            <Route
              path="/ministries/saint-laurence-confirmation-form-2025-2026"
              element={<ConfirmationForm />}
            />
            <Route
              path="/confirmation-results"
              element={<ConfirmationResults />}
            />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
