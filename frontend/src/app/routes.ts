import { createBrowserRouter } from "react-router";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import JobDiscovery from "./pages/JobDiscovery";
import JobDetail from "./pages/JobDetail";
import Applications from "./pages/Applications";
import CVUpload from "./pages/CVUpload";
import Messages from "./pages/Messages";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import RecruiterDashboard from "./pages/recruiter/RecruiterDashboard";
import PostJob from "./pages/recruiter/PostJob";
import ManageJobs from "./pages/recruiter/ManageJobs";
import CandidatePipeline from "./pages/recruiter/CandidatePipeline";
import CandidateDetail from "./pages/recruiter/CandidateDetail";
import Candidates from "./pages/recruiter/Candidates";
import Analytics from "./pages/recruiter/Analytics";
import RecruiterSettings from "./pages/recruiter/RecruiterSettings";
import NotFound from "./pages/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Landing,
  },
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/register",
    Component: Register,
  },
  // Candidate Routes
  {
    path: "/dashboard",
    Component: Dashboard,
  },
  {
    path: "/profile",
    Component: Profile,
  },
  {
    path: "/cv-upload",
    Component: CVUpload,
  },
  {
    path: "/jobs",
    Component: JobDiscovery,
  },
  {
    path: "/jobs/:id",
    Component: JobDetail,
  },
  {
    path: "/applications",
    Component: Applications,
  },
  {
    path: "/messages",
    Component: Messages,
  },
  {
    path: "/notifications",
    Component: Notifications,
  },
  {
    path: "/settings",
    Component: Settings,
  },
  // Recruiter Routes
  {
    path: "/recruiter/dashboard",
    Component: RecruiterDashboard,
  },
  {
    path: "/recruiter/post-job",
    Component: PostJob,
  },
  {
    path: "/recruiter/jobs",
    Component: ManageJobs,
  },
  {
    path: "/recruiter/jobs/:jobId/pipeline",
    Component: CandidatePipeline,
  },
  {
    path: "/recruiter/candidates/:candidateId",
    Component: CandidateDetail,
  },
  {
    path: "/recruiter/candidates",
    Component: Candidates,
  },
  {
    path: "/recruiter/analytics",
    Component: Analytics,
  },
  {
    path: "/recruiter/settings",
    Component: RecruiterSettings,
  },
  // 404
  {
    path: "*",
    Component: NotFound,
  },
]);