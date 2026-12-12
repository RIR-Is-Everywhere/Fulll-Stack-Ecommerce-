const DEFAULT_API_HOST =
  typeof window !== "undefined" && window.location?.hostname
    ? window.location.hostname
    : "localhost";

export const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || `http://${DEFAULT_API_HOST}:5000`;

export const requestJson = async (endpoint, options = {}) => {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch (error) {
    throw new Error(
      `Cannot reach the backend server at ${API_BASE_URL}. Make sure the backend is running.`
    );
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.message || `Request failed with status ${response.status}`);
  }

  return payload;
};
