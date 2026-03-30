import { Toaster } from "react-hot-toast"
import { useAppContext } from "./context/AppContext"
import Loading from "./components/Loading"
import { Navigate, Route, Routes } from "react-router-dom"
import Login from "./pages/Login"
import { Onboarding } from "./pages/Onboarding"

// ❌ OLD: import { Layout } from "lucide-react"
// ✅ NEW: Import your actual Layout component
import Layout from "./pages/Layout" 

import Dashboard from "./pages/Dashboard"
import FoodLog from "./pages/FoodLog"
import ActivityLog from "./pages/ActivityLog"
import { Profile } from "./pages/Profile"
import { SpeedInsights } from "@vercel/speed-insights/react"

export const App = () => {
  const { user, isUserFetched, onboardingCompleted } = useAppContext()

  if (!isUserFetched) {
    return <Loading />
  }

  return (
    <>
      <Toaster position="top-center" reverseOrder={false} />
      <SpeedInsights />
      <Routes>
        {/* LOGIN ROUTE */}
        <Route
          path="/login"
          element={
            user ? (
              onboardingCompleted ? (
                <Navigate to="/" replace />
              ) : (
                <Navigate to="/onboarding" replace />
              )
            ) : (
              <Login />
            )
          }
        />

        {/* ONBOARDING ROUTE */}
        <Route
          path="/onboarding"
          element={
            !user ? (
              <Navigate to="/login" replace />
            ) : onboardingCompleted ? (
              <Navigate to="/" replace />
            ) : (
              <Onboarding />
            )
          }
        />

        {/* PROTECTED APP ROUTES */}
        <Route
          path="/*"
          element={
            !user ? (
              <Navigate to="/login" replace />
            ) : !onboardingCompleted ? (
              <Navigate to="/onboarding" replace />
            ) : (
              <Layout /> // This now refers to your component, not the icon!
            )
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="food" element={<FoodLog />} />
          <Route path="activity" element={<ActivityLog />} />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  )
}