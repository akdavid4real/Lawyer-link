export type Role = "CLIENT" | "LAWYER" | "ADMIN";
export type AccountStatus = "ACTIVE" | "PENDING_APPROVAL" | "SUSPENDED";

export interface AuthResponse {
  token: string;
  userId: number;
  fullName: string;
  email: string;
  role: Role;
  status: AccountStatus;
  emailVerified: boolean;
  phone?: string;
}

export interface Specialty {
  id: number;
  name: string;
}

export interface LawyerProfile {
  id: number;
  user: {
    id: number;
    fullName: string;
    email: string;
  };
  bio: string;
  city: string;
  state: string;
  yearsOfExperience: number;
  languages: string;
  consultationFee: number;
  approvalStatus: string;
  specialties: Specialty[];
}

export interface Appointment {
  id: number;
  clientId: number;
  scheduledAt: string;
  durationMinutes: number;
  status: string;
  paymentStatus: string;
  meetingLink: string;
  notes?: string;
  lawyerProfile: LawyerProfile;
}

export interface DashboardCounts {
  pendingLawyers: number;
  approvedLawyers: number;
  totalClients: number;
  totalAppointments: number;
  confirmedAppointments: number;
  completedAppointments: number;
  totalPayments: number;
  paidPayments: number;
  openInquiries: number;
}

export interface AvailableSlot {
  startsAt: string;
  endsAt: string;
  durationMinutes: number;
}

export interface ContactInquiry {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  legalArea?: string;
  subject: string;
  message: string;
  createdAt: string;
  resolved: boolean;
}

export interface AvailabilityRule {
  id: number;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  active: boolean;
}

export interface ChatMessage {
  id: number;
  appointmentId: number;
  sender: {
    id: number;
    fullName: string;
    email: string;
  };
  body: string;
  sentAt: string;
}
