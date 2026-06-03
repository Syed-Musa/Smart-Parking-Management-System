export function getApiErrorMessage(error, fallback = "Something went wrong") {
  if (!error) return fallback;

  if (!error.response) {
    return error.message === "Network Error"
      ? "Unable to reach the server. Check your connection and try again."
      : error.message || fallback;
  }

  const { status, data } = error.response;

  if (typeof data === "string" && data.trim()) return data;

  if (data?.error && typeof data.error === "string") return data.error;
  if (data?.message && typeof data.message === "string") return data.message;

  if (status === 401) {
    return "Invalid email or password";
  }

  if (status === 403) {
    return "You do not have permission to perform this action";
  }

  if (!data) return fallback;

  if (Array.isArray(data.errors)) {
    return data.errors
      .map((item) => item.defaultMessage ?? item.message ?? String(item))
      .filter(Boolean)
      .join(". ");
  }

  if (typeof data === "object") {
    const messages = Object.entries(data)
      .filter(([key]) => !["timestamp", "status", "path", "error"].includes(key))
      .flatMap(([, value]) => (Array.isArray(value) ? value : [value]))
      .filter((value) => typeof value === "string");

    if (messages.length > 0) return messages.join(". ");
  }

  return fallback;
}
