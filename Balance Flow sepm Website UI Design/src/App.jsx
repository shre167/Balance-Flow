import React, { useState } from "react";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";

function AppShell() {
  const { isAuthenticated } = useAuth();
  const [page, setPage] = useState("login"); // "login" | "signup"

  if (!isAuthenticated) {
    if (page === "signup") {
      return <Signup onSuccess={() => setPage("login")} onGoToLogin={() => setPage("login")} />;
    }
    return <Login onSuccess={() => {}} onGoToSignup={() => setPage("signup")} />;
  }

  return (
    <ProtectedRoute fallback={<Login onGoToSignup={() => setPage("signup")} />}>
      <Dashboard />
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

