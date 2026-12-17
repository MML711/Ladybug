import React, { useState, useEffect } from "react";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import AdminLayout from "./layouts/Admin.js";
import AuthLayout from "./layouts/Auth.js";
import { endSession } from "utils/session";
import { getTokenExpiry } from "utils/currentUser";

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem("token") !== null
  );
  const [authLevel, setAuthLevel] = useState("");

  const token = localStorage.getItem("token");

  // Ends the session when the login token expires, even if the app is left
  // open and idle. The expiry is read from the token itself, so the app and
  // the API agree on it. When the timer fires it reads the token again: if
  // the token was replaced meanwhile (a password change issues a new one),
  // it waits for the new token's expiry instead.
  useEffect(() => {
    if (!isAuthenticated) return;

    let timer;
    const waitForExpiry = () => {
      const left = getTokenExpiry() - Date.now();
      if (left <= 0) {
        endSession("expired");
        return;
      }
      // setTimeout can't wait longer than about 24 days (2^31 - 1 ms): a
      // longer delay fires at once. Tokens last 15 hours, but cap it anyway.
      timer = setTimeout(waitForExpiry, Math.min(left, 2 ** 31 - 1));
    };
    waitForExpiry();
    return () => clearTimeout(timer);
  }, [isAuthenticated]);

  const setAuth = (boolean) => {
    setIsAuthenticated(boolean);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          exact
          path="/auth/*"
          element={
            // Signed-in users who open the login or sign-up page go to the
            // dashboard instead of a blank page.
            isAuthenticated ? (
              <Navigate to="/index" replace />
            ) : (
              <AuthLayout setAuth={setAuth} setAuthLevel={setAuthLevel} />
            )
          }
        />

        <Route
          exact
          path="/*"
          element={
            isAuthenticated && token !== null ? (
              <AdminLayout
                // {...props}
                setAuth={setAuth}
                authLevel={authLevel}
                setAuthLevel={setAuthLevel}
              />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />

        <Route path="*" element={<h1>404 No page found</h1>} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
