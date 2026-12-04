const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export async function analyzeSMS(message) {
  const response = await fetch(`${API_BASE_URL}/api/v1/analyze/sms`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    if (response.status === 422) {
      throw new Error("Please enter a valid SMS message.");
    }

    if (response.status === 503) {
      throw new Error("The SMS analysis model is currently unavailable.");
    }

    throw new Error(`Analysis failed (${response.status}). Please try again.`);
  }

  const data = await response.json();

  if (!data.category || !data.interpretation || !data.disclaimer) {
    throw new Error("The analyser returned an incomplete response.");
  }

  return data;
}
