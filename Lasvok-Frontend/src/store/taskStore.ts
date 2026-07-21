import { create } from "zustand";
import { Task, Submission, SubmissionStatus } from "@/lib/api/types";
import { apiClient } from "@/lib/api/client";
import axios from "axios";

interface TaskState {
  tasks: Task[];
  activeTask: Task | null;
  submissions: Record<string, Submission>; // key: taskId
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchTasks: () => Promise<Task[]>;
  fetchTaskDetail: (id: string) => Promise<Task>;

  // Alur Kritis Upload & Submit Tugas
  submitTask: (taskId: string, fileName: string, file: File) => Promise<Submission>;

  // Siber & PK Actions
  fetchGroupSubmissions: (kelompokId?: string) => Promise<Submission[]>;
  gradeSubmission: (
    submissionId: string,
    score: number,
    status: SubmissionStatus,
    feedback?: string
  ) => Promise<Submission>;

  clearError: () => void;
}

const mapBackendSubmission = (sub: any): Submission => {
  if (!sub) return sub;
  return {
    ...sub,
    id: String(sub.id),
    task_id: String(sub.task_id),
    user_id: String(sub.user_id),
    score: sub.grade !== undefined && sub.grade !== null ? Number(sub.grade) : undefined,
    file_name: sub.file_name || (sub.file_url ? sub.file_url.split("/").pop()?.split("?")[0] : "file"),
    submitted_at: sub.created_at || sub.submitted_at,
  };
};

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  activeTask: null,
  submissions: {},
  isLoading: false,
  error: null,

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get("/mhs/tasks");
      const rawData = response.data;

      const tasks: Task[] = [];
      const submissions: Record<string, Submission> = {};

      if (Array.isArray(rawData)) {
        rawData.forEach((item: any) => {
          if (item && item.task !== undefined && item.task !== null) {
            tasks.push(item.task);
            if (item.submission) {
              submissions[String(item.task.id)] = mapBackendSubmission(item.submission);
            }
          } else if (item && item.id !== undefined) {
            tasks.push(item);
            if (item.submission) {
              submissions[String(item.id)] = mapBackendSubmission(item.submission);
            }
          }
        });
      }

      set({ tasks, submissions, isLoading: false });
      return tasks;
    } catch (err: any) {
      const msg = err.response?.data?.message || "Gagal memuat daftar tugas.";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  fetchTaskDetail: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get(`/mhs/tasks/${id}`);
      const data = response.data;
      const activeTask = data.task || data;

      if (data.submission) {
        const mappedSub = mapBackendSubmission(data.submission);
        set((state) => ({
          submissions: {
            ...state.submissions,
            [id]: mappedSub,
            [activeTask.id]: mappedSub
          }
        }));
      }

      set({ activeTask, isLoading: false });
      return activeTask;
    } catch (err: any) {
      const msg = err.response?.data?.message || "Gagal memuat detail tugas.";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  submitTask: async (taskId, fileName, file) => {
    set({ isLoading: true, error: null });
    try {
      // Direct Multipart Upload to Backend Proxy Endpoint
      const formData = new FormData();
      formData.append("task_id", taskId);
      formData.append("file", file);

      const submissionRes = await apiClient.post("/mhs/submissions/direct", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // Backend returns { message, submission }
      const rawSubmission = submissionRes.data.submission;
      const submission = mapBackendSubmission(rawSubmission);

      // Update state local
      set((state) => ({
        submissions: {
          ...state.submissions,
          [taskId]: submission,
        },
        isLoading: false,
      }));

      return submission;
    } catch (err: any) {
      const msg = err.response?.data?.message || "Gagal mengunggah tugas.";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  fetchGroupSubmissions: async (taskId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get("/siber/submissions", {
        params: taskId ? { task_id: taskId } : undefined,
      });
      const rawData = Array.isArray(response.data) ? response.data : (response.data.data || []);
      const list = rawData.map(mapBackendSubmission);
      set({ isLoading: false });
      return list;
    } catch (err: any) {
      const msg = err.response?.data?.message || "Gagal memuat data pengumpulan.";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  gradeSubmission: async (submissionId, score, status, feedback) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post(`/siber/submissions/${submissionId}/grade`, {
        grade: score,
        status,
        feedback,
      });
      const rawSubmission = response.data.submission;
      const updatedSubmission = mapBackendSubmission(rawSubmission);

      // Update state submissions lokal jika ada
      set((state) => {
        const newSubmissions = { ...state.submissions };
        const taskId = updatedSubmission.task_id;
        if (newSubmissions[taskId] && newSubmissions[taskId].id === submissionId) {
          newSubmissions[taskId] = updatedSubmission;
        }
        return { submissions: newSubmissions, isLoading: false };
      });

      return updatedSubmission;
    } catch (err: any) {
      const msg = err.response?.data?.message || "Gagal melakukan penilaian.";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  clearError: () => set({ error: null }),
}));
