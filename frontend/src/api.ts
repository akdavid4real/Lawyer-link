import type {
  AuthResponse,
  DashboardCounts,
  LawyerProfile,
  Specialty,
  Appointment,
  AvailabilityRule,
  ChatMessage,
  AvailableSlot,
  ContactInquiry
} from "./types";

const API_URL = `${import.meta.env.VITE_API_URL ?? "http://localhost:8080"}/api`;

function headers() {
  const token = localStorage.getItem("lawyer-link-token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...headers(),
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message ?? "Request failed");
  }

  return response.json();
}

export const api = {
  register: (payload: Record<string, unknown>) =>
    request<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload: Record<string, unknown>) =>
    request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  me: () => request<AuthResponse>("/auth/me"),
  updateAccountSettings: (payload: Record<string, unknown>) =>
    request<AuthResponse>("/account/settings", { method: "PUT", body: JSON.stringify(payload) }),
  changePassword: (payload: Record<string, unknown>) =>
    request<void>("/account/password", { method: "PUT", body: JSON.stringify(payload) }),
  resendVerification: () => request<void>("/auth/resend-verification", { method: "POST" }),
  verifyEmail: (token: string) => request<AuthResponse>(`/auth/verify-email?token=${encodeURIComponent(token)}`, { method: "POST" }),
  listLawyers: (params?: { keyword?: string; specialty?: string; state?: string; maxFee?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.keyword) searchParams.set("keyword", params.keyword);
    if (params?.specialty) searchParams.set("specialty", params.specialty);
    if (params?.state) searchParams.set("state", params.state);
    if (typeof params?.maxFee === "number" && !Number.isNaN(params.maxFee)) {
      searchParams.set("maxFee", String(params.maxFee));
    }
    const query = searchParams.toString();
    return request<LawyerProfile[]>(`/lawyers${query ? `?${query}` : ""}`);
  },
  getLawyer: (lawyerId: number) => request<LawyerProfile>(`/lawyers/${lawyerId}`),
  getLawyerSlots: (lawyerId: number, days = 14, durationMinutes = 60) =>
    request<AvailableSlot[]>(`/lawyers/${lawyerId}/slots?days=${days}&durationMinutes=${durationMinutes}`),
  listSpecialties: () => request<Specialty[]>("/specialties"),
  getOwnLawyerProfile: () => request<LawyerProfile>("/lawyers/me"),
  updateProfile: (payload: Record<string, unknown>) =>
    request<LawyerProfile>("/lawyers/me/profile", { method: "POST", body: JSON.stringify(payload) }),
  addAvailability: (payload: Record<string, unknown>) =>
    request<AvailabilityRule>("/lawyers/me/availability", { method: "POST", body: JSON.stringify(payload) }),
  getAvailability: () => request<AvailabilityRule[]>("/lawyers/me/availability"),
  toggleAvailability: (availabilityId: number) =>
    request<AvailabilityRule>(`/lawyers/me/availability/${availabilityId}/toggle`, { method: "PATCH" }),
  deleteAvailability: (availabilityId: number) =>
    request<void>(`/lawyers/me/availability/${availabilityId}`, { method: "DELETE" }),
  bookAppointment: (payload: Record<string, unknown>) =>
    request<Appointment>("/appointments", { method: "POST", body: JSON.stringify(payload) }),
  myAppointments: () => request<Appointment[]>("/appointments/me"),
  cancelAppointment: (appointmentId: number) =>
    request<Appointment>(`/appointments/${appointmentId}/cancel`, { method: "PATCH" }),
  completeAppointment: (appointmentId: number) =>
    request<Appointment>(`/appointments/${appointmentId}/complete`, { method: "PATCH" }),
  initializePayment: (appointmentId: number) =>
    request<{ reference: string; authorizationUrl: string; amount: number; live: boolean }>(`/payments/initialize/${appointmentId}`, { method: "POST" }),
  verifyPayment: (reference: string) => request(`/payments/verify/${reference}`, { method: "POST" }),
  getChatMessages: (appointmentId: number) => request<ChatMessage[]>(`/chat/${appointmentId}`),
  sendChatMessage: (payload: { appointmentId: number; body: string }) =>
    request<ChatMessage>("/chat", { method: "POST", body: JSON.stringify(payload) }),
  adminDashboard: () => request<DashboardCounts>("/admin/dashboard"),
  pendingLawyers: () => request<LawyerProfile[]>("/admin/lawyers/pending"),
  approveLawyer: (lawyerProfileId: number) =>
    request<LawyerProfile>(`/admin/lawyers/${lawyerProfileId}/approve`, { method: "PATCH" }),
  rejectLawyer: (lawyerProfileId: number) =>
    request<LawyerProfile>(`/admin/lawyers/${lawyerProfileId}/reject`, { method: "PATCH" }),
  listInquiries: () => request<ContactInquiry[]>("/admin/inquiries"),
  resolveInquiry: (inquiryId: number) =>
    request<ContactInquiry>(`/admin/inquiries/${inquiryId}/resolve`, { method: "PATCH" })
};
