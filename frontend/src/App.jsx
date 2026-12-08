
import { lazy, Suspense } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import ProtectedRoute from "./components/auth/ProtectedRoute";

import "./App.css";

// Load pages only when they are needed.

const LandingPage = lazy(
  () => import("./pages/LandingPage")
);

const SignInPage = lazy(
  () => import("./pages/SignInPage")
);

const SignUpPage = lazy(
  () => import("./pages/SignUpPage")
);

const DashboardPage = lazy(
  () => import("./pages/DashboardPage")
);

const NewAnalysisPage = lazy(
  () => import("./pages/NewAnalysisPage")
);

const MissionControlPage = lazy(
  () => import("./pages/MissionControlPage")
);

const ReportPage = lazy(
  () => import("./pages/ReportPage")
);

const HistoryPage = lazy(
  () => import("./pages/HistoryPage")
);

const SettingsPage = lazy(
  () => import("./pages/SettingsPage")
);

const NotFoundPage = lazy(
  () => import("./pages/NotFoundPage")
);


// Loading screen

function PageLoader() {
  return (
    <div
      className="app-page-loader"
      role="status"
      aria-live="polite"
    >
      <div
        className="app-loader-spinner"
        aria-hidden="true"
      />

      <h2>AgentSangam</h2>

      <p>Loading your workspace...</p>
    </div>
  );
}


export default function App() {
  return (
    <BrowserRouter>

      <Suspense fallback={<PageLoader />}>

        <Routes>

          <Route
            path="/"
            element={<LandingPage />}
          />

          <Route
            path="/signin"
            element={<SignInPage />}
          />

          <Route
            path="/signup"
            element={<SignUpPage />}
          />

          <Route element={<ProtectedRoute />}>

            <Route
              path="/dashboard"
              element={<DashboardPage />}
            />

            <Route
              path="/new-analysis"
              element={<NewAnalysisPage />}
            />

            <Route
              path="/analysis/new"
              element={<NewAnalysisPage />}
            />

            <Route
              path="/mission-control"
              element={<MissionControlPage />}
            />

            <Route
              path="/analysis/:id/live"
              element={<MissionControlPage />}
            />

            <Route
              path="/report"
              element={<ReportPage />}
            />

            <Route
              path="/analysis/:id/report"
              element={<ReportPage />}
            />

            <Route
              path="/history"
              element={<HistoryPage />}
            />

            <Route
              path="/settings"
              element={<SettingsPage />}
            />

          </Route>

          <Route
            path="*"
            element={<NotFoundPage />}
          />

        </Routes>

      </Suspense>

    </BrowserRouter>
  );
}
