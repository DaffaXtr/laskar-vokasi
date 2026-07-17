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
              submissions[String(item.task.id)] = item.submission;
            }
          } else if (item && item.id !== undefined) {
            tasks.push(item);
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
        set((state) => ({
          submissions: {
            ...state.submissions,
            [id]: data.submission,
            [activeTask.id]: data.submission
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
      // 1. Dapatkan Pre-signed URL dari backend
      const presignedRes = await apiClient.post(`/tasks/${taskId}/presigned-url`, {
        file_name: fileName,
        file_type: file.type,
      });

      const { upload_url, file_url } = presignedRes.data.data;

      // 2. Upload file langsung dari client ke Object Storage (S3/R2/Spaces)
      // Gunakan instance Axios polosan (tanpa header Authorization JWT kita)
      await axios.put(upload_url, file, {
        headers: {
          "Content-Type": file.type,
        },
      });

      // 3. Daftarkan metadata upload ke Backend SIMO
      const submissionRes = await apiClient.post(`/tasks/${taskId}/submit`, {
        file_name: fileName,
        file_url: file_url, // URL publik/privat file di S3
      });

      const submission = submissionRes.data.data as Submission;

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

  fetchGroupSubmissions: async (kelompokId) => {
    set({ isLoading: true, error: null });
    try {
      const url = kelompokId ? `/submissions?kelompok_id=${kelompokId}` : "/submissions";
      const response = await apiClient.get(url);
      const list = response.data.data as Submission[];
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
      const response = await apiClient.post(`/submissions/${submissionId}/grade`, {
        score,
        status,
        feedback,
      });
      const updatedSubmission = response.data.data as Submission;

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
