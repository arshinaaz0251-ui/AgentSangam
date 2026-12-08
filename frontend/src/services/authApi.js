
export const API_BASE_URL = import.meta.env.PROD
  ? ""
  : (
      import.meta.env.VITE_API_URL ||
      "http://localhost:8000"
    ).replace(/\/+$/, "");

async function request(path, options = {}) {
  const response = await fetch(
    `${API_BASE_URL}/api/auth${path}`,
    {
      ...options,
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    }
  );

  const contentType =
    response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    throw new Error(
      `Backend connection failed (${response.status}).`
    );
  }

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Authentication request failed."
    );

    error.status = response.status;
    throw error;
  }

  return data;
}

export function signup(name, email, password) {
  return request("/signup", {
    method: "POST",
    body: JSON.stringify({
      name,
      email,
      password,
    }),
  });
}

export function signin(email, password) {
  return request("/signin", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
    }),
  });
}

export function getCurrentUser() {
  return request("/me");
}

export function signout() {
  return request("/signout", {
    method: "POST",
  });
}

export function updateProfile(name) {
  return request("/profile", {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });
}

export function changePassword(
  currentPassword,
  newPassword
) {
  return request("/change-password", {
    method: "POST",
    body: JSON.stringify({
      current_password: currentPassword,
      new_password: newPassword,
    }),
  });
}

export function getSessions() {
  return request("/sessions");
}

export function signoutOtherSessions() {
  return request("/signout-others", {
    method: "POST",
  });
}
