const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export async function sendChatMessage(message, history = [], accessToken) {
  if (!accessToken) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      message,
      history: history.slice(-10),
    }),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    if (response.status === 503) {
      throw new Error(
        "The assistant is temporarily unavailable. Please try again later.",
      );
    }

    if (response.status === 502) {
      throw new Error(
        "The assistant could not generate a response. Please try again.",
      );
    }

    throw new Error(`Request failed (${response.status}). Please try again.`);
  }

  const data = await response.json();

  if (!data.reply) {
    throw new Error("The assistant returned an empty response.");
  }

  return data.reply;
}
