import axios from "axios";
import { store } from "./store";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8080/api",
});

api.interceptors.request.use((config) => {
  const token = store.getState().auth.user?.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export type Job = {
  id: number;
  title: string;
  description: string;
  salary: number;
  location?: string;
  requiredSkills?: string;
  jobType: string;
  status: string;
  experienceLevel?: string;
  company?: { id: number; name: string };
  matchScore?: number;
};

export type Company = {
  id: number;
  name: string;
  description: string;
  website: string;
  logo?: string | null;
  location?: string | null;
  verified?: boolean;
};

export type UserResponse = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  profileImage?: string | null;
  bio?: string | null;
  role: "ADMIN" | "EMPLOYER" | "JOB_SEEKER";
};

export type AuthResponse = {
  tokenType: string;
  accessToken: string;
  user: UserResponse;
};

export type Resume = {
  id: number;
  fileName: string;
  fileUrl?: string | null;
  fileType?: string;
  extractedText: string;
  uploadedAt?: string;
};

export type Notification = {
  id: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt?: string;
};

export type SavedJob = {
  id: number;
  savedAt?: string;
  job: Job;
};

export type Application = {
  id: number;
  status: string;
  matchScore?: number;
  aiSummary?: string;
  job: Job;
  applicant?: UserResponse;
  resume?: Resume;
  appliedAt?: string;
};

export type Interview = {
  id: number;
  interviewDate?: string;
  meetingLink?: string;
  status?: string;
  notes?: string;
  application?: Application;
};

export type AdminSummary = {
  users: number;
  companies: number;
  jobs: number;
  applications: number;
};

export type AIAnalysisResponse = {
  id: number;
  resumeScore: number;
  missingSkills: string;
  recommendations: string;
  analyzedAt?: string;
  resumeId: number;
  jobId: number;
};

export type Post = {
  id: number;
  content: string;
  postType: string;
  createdAt?: string;
  author?: UserResponse;
  job?: Job;
};

export function getErrorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (error && typeof error === "object" && "response" in error) {
    const data = (error as { response?: { data?: Record<string, string> } }).response?.data;
    if (data?.message) return data.message;
    if (data?.errorMessage) return data.errorMessage;
    if (data) {
      const firstFieldError = Object.entries(data).find(([key, value]) => key !== "status" && typeof value === "string");
      if (firstFieldError) return firstFieldError[1];
    }
  }
  return fallback;
}
