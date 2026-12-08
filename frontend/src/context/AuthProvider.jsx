import { useEffect, useState } from "react";

import AuthContext from "./AuthContext";

import * as authApi from "../services/authApi";

export default function AuthProvider({ children }) {

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [sessionError, setSessionError] = useState("");

  useEffect(() => {

    let active = true;

    async function restoreSession() {

      try {

        const currentUser =
          await authApi.getCurrentUser();

        if (active) {
          setUser(currentUser);
        }

      } catch (error) {

        if (active) {

          setUser(null);

          if (error.status !== 401) {

            setSessionError(
              "Unable to connect to the authentication server."
            );

          }

        }

      } finally {

        if (active) setLoading(false);

      }

    }

    restoreSession();

    return () => {
      active = false;
    };

  }, []);


  async function signin(email, password) {

    const currentUser = await authApi.signin(
      email,
      password
    );

    setUser(currentUser);
    setSessionError("");

    return currentUser;
  }


  async function signup(name, email, password) {

    const currentUser = await authApi.signup(
      name,
      email,
      password
    );

    setUser(currentUser);
    setSessionError("");

    return currentUser;
  }


  async function updateProfile(name) {

    const updatedUser =
      await authApi.updateProfile(name);

    setUser(updatedUser);

    return updatedUser;
  }


  async function signout() {

    await authApi.signout();

    setUser(null);
    setSessionError("");
  }


  return (

    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionError,
        signin,
        signup,
        signout,
        updateProfile,
      }}
    >

      {children}

    </AuthContext.Provider>

  );
}