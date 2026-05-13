import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getSecureApiData } from "./services/api";
import Loader from "./layout/loader";

const ProtectedRoute = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await getSecureApiData("get-admin-profile");
        if (res.success) {
          setIsAuth(true);
        } else {
          setIsAuth(false);
        }
      } catch (error) {
        localStorage.clear();
        setIsAuth(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) return <Loader/>;

  return isAuth ? children : <Navigate to="/" replace />;
};

export default ProtectedRoute;