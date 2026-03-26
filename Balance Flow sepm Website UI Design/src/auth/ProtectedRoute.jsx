import React from "react";
import { useAuth } from "./AuthContext";

export default function ProtectedRoute({ children, fallback = null }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return fallback;
  if (!isAuthenticated) return fallback;
  return children;
}

