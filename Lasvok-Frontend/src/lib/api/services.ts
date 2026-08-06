import { apiClient } from "./client";
import type {
    User,
    Task,
    Submission,
    Announcement,
    ProgramStudi,
    StudentProgress,
} from "./types";

// ─── Dashboard Stats ─────────────────────────────────────────────────────────

export interface DashboardStats {
    total_students: number;
    total_tasks: number;
    completed_profiles_count?: number;
    tasks_ending_today?: number;
    submissions: {
        approved: number;
        pending: number;
        rejected: number;
        revisi: number;
    };
    weekly_trend?: {
        categories: string[];
        uploaded: number[];
        approved: number[];
    };
    submission_target?: {
        ratio: number;
        students_submitted: number;
        students_pending: number;
    };
    generated_at: string;
}

export const getAdminStats = async (): Promise<DashboardStats> => {
    try {
        const res = await apiClient.get("/admin/stats");
        return res.data;
    } catch (err) {
        console.error("Error fetching admin stats:", err);
        return {
            total_students: 0,
            total_tasks: 0,
            submissions: { approved: 0, pending: 0, rejected: 0, revisi: 0 },
            generated_at: new Date().toISOString(),
        };
    }
};

// ─── Users ────────────────────────────────────────────────────────────────────

export interface GetUsersParams {
    page?: number;
    limit?: number;
    search?: string;
    role_id?: number;
}

export interface GetUsersResponse {
    data: User[];
    total: number;
    page: number;
    limit: number;
}

export const getUsers = async (
    params?: GetUsersParams
): Promise<GetUsersResponse> => {
    const res = await apiClient.get("/admin/users", { params });
    return res.data;
};

export interface CreateUserPayload {
    nim: string;
    name: string;
    password: string;
    role_id: number;
    group_id?: number | null;
    program_studi_id?: number | null;
    whatsapp?: string;
}

export const createUser = async (data: CreateUserPayload): Promise<User> => {
    const res = await apiClient.post("/admin/users", data);
    return res.data.user;
};

export interface UpdateUserPayload {
    name?: string;
    role_id?: number;
    group_id?: number | null;
    program_studi_id?: number | null;
    whatsapp?: string;
}

export const updateUser = async (
    id: number,
    data: UpdateUserPayload
): Promise<void> => {
    await apiClient.put(`/admin/users/${id}`, data);
};

export const deleteUser = async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/users/${id}`);
};

export interface UpdateProfilePayload {
    name?: string;
    whatsapp?: string;
    photo_url?: string;
}

export interface UpdateProfileResponse {
    message: string;
    token?: string;
    user: User;
}

export const updateProfile = async (
    data: UpdateProfilePayload
): Promise<UpdateProfileResponse> => {
    const res = await apiClient.put("/profile", data);
    return res.data;
};

export interface BulkImportResponse {
    message: string;
    job_id: string;
    count: number;
}

export const bulkImportUsers = async (
    file: File,
    type: "mahasiswa" | "panitia" = "mahasiswa"
): Promise<BulkImportResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await apiClient.post(`/admin/users/bulk-import?type=${type}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
};

export const exportCredentials = async (jobId: string): Promise<Blob> => {
    const res = await apiClient.get("/admin/users/export-credentials", {
        params: { job_id: jobId },
        responseType: "blob",
    });
    return res.data;
};

// ─── Tasks ────────────────────────────────────────────────────────────────────

export const getTasks = async (): Promise<Task[]> => {
    try {
        const res = await apiClient.get("/mhs/tasks");
        // Admin sees raw array; Mahasiswa sees array of {task, submission}
        if (Array.isArray(res.data)) {
            return res.data.map((item: any) =>
                item.id !== undefined ? item : item.task
            );
        }
        return [];
    } catch (err) {
        console.error("Error fetching tasks:", err);
        return [];
    }
};

export const getAdminTasks = async (): Promise<Task[]> => {
    try {
        // Admin uses the same GET /mhs/tasks but is not Mahasiswa, so it returns raw tasks
        const res = await apiClient.get("/mhs/tasks");
        return Array.isArray(res.data) ? res.data : [];
    } catch (err) {
        console.error("Error fetching admin tasks:", err);
        return [];
    }
};

export interface CreateTaskPayload {
    title: string;
    description?: string;
    deadline: string; // RFC3339
    attachments?: { file_name: string; file_url: string }[];
}

export const createTask = async (
    data: CreateTaskPayload
): Promise<Task> => {
    const res = await apiClient.post("/admin/tasks", data);
    return res.data.task;
};

export const updateTask = async (
    id: number,
    data: Partial<CreateTaskPayload>
): Promise<void> => {
    await apiClient.put(`/admin/tasks/${id}`, data);
};

export const deleteTask = async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/tasks/${id}`);
};

export interface AttachmentUploadURLResponse {
    object_key: string;
    file_name: string;
}

export const requestAttachmentUploadUrl = async (
    file: File
): Promise<AttachmentUploadURLResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await apiClient.post("/admin/tasks/upload-url", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
};

export interface GetSubmissionsParams {
    status?: string;
    task_id?: number;
    group_id?: number;
    page?: number;
    limit?: number;
}

export interface GetSubmissionsResponse {
    data: Submission[];
    total: number;
}

export const getSubmissions = async (
    params?: GetSubmissionsParams
): Promise<GetSubmissionsResponse> => {
    try {
        const res = await apiClient.get("/siber/submissions", { params });
        if (Array.isArray(res.data)) {
            return { data: res.data, total: res.data.length };
        }
        return res.data;
    } catch (err) {
        console.error("Error fetching submissions:", err);
        return { data: [], total: 0 };
    }
};

export interface GradeSubmissionPayload {
    status: string; // "Approved" | "Rejected" | "Revisi"
    grade?: number;
    feedback?: string;
}

export const gradeSubmission = async (
    id: number,
    data: GradeSubmissionPayload
): Promise<void> => {
    await apiClient.post(`/siber/submissions/${id}/grade`, data);
};

export const getGroupsList = async (): Promise<any[]> => {
    try {
        const res = await apiClient.get("/siber/groups");
        return res.data?.data ?? [];
    } catch (err) {
        try {
            const fallbackRes = await apiClient.get("/admin/groups");
            return fallbackRes.data?.data ?? [];
        } catch {
            return [];
        }
    }
};

// ─── Group Progress (PK) ─────────────────────────────────────────────────────

export const getGroupProgress = async (): Promise<StudentProgress[]> => {
    try {
        const res = await apiClient.get("/pk/progress");
        if (Array.isArray(res.data)) return res.data;
        return res.data?.data ?? [];
    } catch (err: any) {
        if (err.response?.status === 404) {
            return [];
        }
        console.error("Error fetching group progress:", err);
        return [];
    }
};

// ─── Announcements ────────────────────────────────────────────────────────────

export const getAnnouncements = async (): Promise<Announcement[]> => {
    try {
        const res = await apiClient.get("/announcements");
        if (Array.isArray(res.data)) return res.data;
        return res.data?.data ?? [];
    } catch (err) {
        console.error("Error fetching announcements:", err);
        return [];
    }
};

export interface CreateAnnouncementPayload {
    title: string;
    content: string;
}

export const createAnnouncement = async (
    data: CreateAnnouncementPayload
): Promise<Announcement> => {
    const res = await apiClient.post("/admin/announcements", data);
    return res.data;
};

export const updateAnnouncement = async (
    id: number,
    data: CreateAnnouncementPayload
): Promise<void> => {
    await apiClient.put(`/admin/announcements/${id}`, data);
};

export const deleteAnnouncement = async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/announcements/${id}`);
};

// ─── Program Studi ────────────────────────────────────────────────────────────

export const getProgramStudiList = async (): Promise<ProgramStudi[]> => {
    const res = await apiClient.get("/program-studi");
    return res.data?.data ?? res.data ?? [];
};

export const createProgramStudi = async (name: string): Promise<ProgramStudi> => {
    const res = await apiClient.post("/admin/program-studi", { name });
    return res.data.data;
};

export const updateProgramStudi = async (
    id: number,
    name: string
): Promise<ProgramStudi> => {
    const res = await apiClient.put(`/admin/program-studi/${id}`, { name });
    return res.data.data;
};

export const deleteProgramStudi = async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/program-studi/${id}`);
};

// ─── Change Password (Authenticated User) ───────────────────────────

export interface ChangePasswordPayload {
    old_password: string;
    new_password: string;
    confirm_password: string;
}

export const changePassword = async (
    data: ChangePasswordPayload
): Promise<void> => {
    await apiClient.post("/auth/change-password", data);
};
