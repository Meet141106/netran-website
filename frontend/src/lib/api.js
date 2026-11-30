import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API, timeout: 20000 });

export const postContact = (payload) => api.post("/contact", payload).then((r) => r.data);
export const postWaitlist = (payload) => api.post("/waitlist", payload).then((r) => r.data);
export const postNewsletter = (payload) => api.post("/newsletter", payload).then((r) => r.data);
export const postUpload = (file) => {
  const fd = new FormData();
  fd.append("file", file);
  return api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" }, timeout: 60000 }).then((r) => r.data);
};

export async function streamIdea(idea, { onDelta, onDone, onError } = {}) {
  try {
    const res = await fetch(`${API}/ai/idea`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idea }),
    });
    if (!res.ok) {
      onError?.("The copilot is not available right now. Try again shortly.");
      return;
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split("\n\n");
      buf = lines.pop() || "";
      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        try {
          const evt = JSON.parse(line.slice(6));
          if (evt.delta) onDelta?.(evt.delta);
          else if (evt.error) onError?.(evt.error);
          else if (evt.done) onDone?.();
        } catch (_) {}
      }
    }
    onDone?.();
  } catch (e) {
    onError?.("Connection dropped mid-rapid. Try again.");
  }
}
