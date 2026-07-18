import { API_BASE_URL } from "./api";

/**
 * Streams a chat response from the backend using Server-Sent Events.
 * Calls onToken(text) for every token received, and onDone() when finished.
 */
export async function streamChatMessage({ message, sessionId, onToken, onDone, onError }) {
  const token = localStorage.getItem("access_token");

  try {
    const response = await fetch(`${API_BASE_URL}/api/chat/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ message, session_id: sessionId, stream: true }),
    });

    if (!response.ok || !response.body) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n\n");
      buffer = lines.pop(); // keep incomplete chunk in buffer

      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const jsonStr = line.replace("data:", "").trim();
        if (!jsonStr) continue;
        const parsed = JSON.parse(jsonStr);
        if (parsed.token) onToken(parsed.token);
        if (parsed.done) onDone();
      }
    }
  } catch (err) {
    onError?.(err);
  }
}
