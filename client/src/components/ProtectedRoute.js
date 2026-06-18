import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, role }) => {
  const isAdminLoggedIn = sessionStorage.getItem("isLoggedIn") === "true";
  const isUserLoggedIn = !!sessionStorage.getItem("token");

  if (role === "admin") {
    return isAdminLoggedIn ? children : <Navigate to="/login" replace />;
  }

  if (role === "user") {
    return isUserLoggedIn ? children : <Navigate to="/login" replace />;
  }

  return (isAdminLoggedIn || isUserLoggedIn) ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
