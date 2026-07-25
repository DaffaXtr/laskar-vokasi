export type UserRole = "Admin" | "Siber" | "PK" | "Mahasiswa" | "Mhs";

export interface ProgramStudi {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  nim: string;
  name: string;
  role_id: number;
  role: { id: number; name: UserRole };
  group_id?: number;
  group?: { id: number; name: string; pk_id?: number };
  program_studi_id?: number;
  program_studi?: ProgramStudi;
  is_first_login: boolean;
  is_profile_complete: boolean;
  whatsapp?: string;
  photo_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Attachment {
  id: string;
  task_id: string;
  file_name: string;
  file_url: string;
  uploaded_at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  deadline: string;
  attachments: Attachment[];
  created_at: string;
  updated_at: string;
}

export type SubmissionStatus = "Pending" | "Approved" | "Rejected" | "Revisi";

export interface Submission {
  id: string;
  task_id: string;
  user_id: string;
  user?: Partial<User>; // Metadata mahasiswa pengumpul
  file_name: string;
  file_url: string; // URL file yang diunggah langsung ke S3
  status: SubmissionStatus;
  score?: number; // Nilai opsional dari Siber
  feedback?: string; // Koreksi/catatan dari Siber
  submitted_at: string;
  updated_at: string;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  author_id: number;
  author_name: string;
  created_at: string;
  updated_at: string;
}

// Kontrak Umum API Response
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

export interface AuthResponse {
  token: string;
  refresh_token: string;
  user: User;
}

export interface StudentSubmissionProgress {
  taskTitle: string;
  status: string;
  score?: number;
}

export interface StudentProgress {
  id: string | number;
  nim: string;
  nama: string;
  whatsapp?: string;
  photo_url?: string;
  program_studi?: string;
  tasksCompleted: number;
  totalTasks: number;
  submissions: StudentSubmissionProgress[];
}

