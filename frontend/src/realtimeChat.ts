import type { ChatMessage } from "./types";

type ConnectionState = "connecting" | "live" | "reconnecting" | "offline" | "error";

type AppointmentChatConnectionOptions = {
  appointmentId: number;
  token: string;
  onMessage: (message: ChatMessage) => void;
  onStateChange?: (state: ConnectionState) => void;
};

type AppointmentChatConnection = {
  disconnect: () => void;
  send: (body: string) => void;
};

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

function websocketUrl() {
  const url = new URL(API_BASE_URL);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.pathname = "/ws/chat";
  url.search = "";
  url.hash = "";
  return url.toString();
}

function buildFrame(command: string, headers: Record<string, string>, body = "") {
  const lines = [command, ...Object.entries(headers).map(([key, value]) => `${key}:${value}`), "", body];
  return `${lines.join("\n")}\u0000`;
}

function parseFrame(frame: string) {
  const trimmed = frame.trim();
  if (!trimmed) return null;
  const [headerBlock, ...bodyParts] = trimmed.split("\n\n");
  const headerLines = headerBlock.split("\n");
  const command = headerLines[0];
  const headers: Record<string, string> = {};

  for (const line of headerLines.slice(1)) {
    const separatorIndex = line.indexOf(":");
    if (separatorIndex === -1) continue;
    const key = line.slice(0, separatorIndex);
    const value = line.slice(separatorIndex + 1);
    headers[key] = value;
  }

  return {
    command,
    headers,
    body: bodyParts.join("\n\n")
  };
}

export function createAppointmentChatConnection({
  appointmentId,
  token,
  onMessage,
  onStateChange
}: AppointmentChatConnectionOptions): AppointmentChatConnection {
  let socket: WebSocket | null = null;
  let buffer = "";
  let active = true;
  let connected = false;
  let reconnectTimer: number | null = null;
  const destination = `/user/queue/appointments/${appointmentId}`;
  const wsUrl = websocketUrl();

  const setState = (state: ConnectionState) => onStateChange?.(state);

  function clearReconnectTimer() {
    if (reconnectTimer !== null) {
      window.clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  }

  function scheduleReconnect() {
    if (!active || reconnectTimer !== null) return;
    setState("reconnecting");
    reconnectTimer = window.setTimeout(() => {
      reconnectTimer = null;
      connect();
    }, 2000);
  }

  function handleFrame(frame: string) {
    const parsed = parseFrame(frame);
    if (!parsed) return;

    if (parsed.command === "CONNECTED") {
      connected = true;
      setState("live");
      socket?.send(buildFrame("SUBSCRIBE", {
        id: `appointment-${appointmentId}`,
        destination
      }));
      return;
    }

    if (parsed.command === "MESSAGE") {
      try {
        onMessage(JSON.parse(parsed.body) as ChatMessage);
      } catch {
        setState("error");
      }
      return;
    }

    if (parsed.command === "ERROR") {
      connected = false;
      setState("error");
      socket?.close();
    }
  }

  function connect() {
    clearReconnectTimer();
    connected = false;
    setState(socket ? "reconnecting" : "connecting");
    socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      const host = new URL(wsUrl).host;
      socket?.send(buildFrame("CONNECT", {
        "accept-version": "1.2",
        Authorization: `Bearer ${token}`,
        host
      }));
    };

    socket.onmessage = (event) => {
      buffer += typeof event.data === "string" ? event.data : "";
      const frames = buffer.split("\u0000");
      buffer = frames.pop() ?? "";
      frames.forEach(handleFrame);
    };

    socket.onclose = () => {
      connected = false;
      if (!active) {
        setState("offline");
        return;
      }
      scheduleReconnect();
    };

    socket.onerror = () => {
      setState("error");
    };
  }

  connect();

  return {
    disconnect() {
      active = false;
      clearReconnectTimer();
      connected = false;
      setState("offline");
      socket?.close();
      socket = null;
    },
    send(body: string) {
      if (!connected || !socket || socket.readyState !== WebSocket.OPEN) {
        throw new Error("Live chat is reconnecting. Please wait a moment and send again.");
      }
      socket.send(buildFrame("SEND", {
        destination: "/app/chat.send",
        "content-type": "application/json"
      }, JSON.stringify({ appointmentId, body })));
    }
  };
}

export type { ConnectionState };
