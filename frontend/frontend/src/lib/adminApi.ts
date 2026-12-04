const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export async function uploadFormData<T>(
  endpoint: string,
  formData: FormData,
  token: string
): Promise<T> {
  const res = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Upload failed');
  return data;
}

export interface QuestionPaper {
  _id: string;
  title: string;
  year: number;
  pdfUrl: string;
  parseStatus: 'pending' | 'processing' | 'done' | 'failed';
  totalQuestions: number;
  examId?: { _id: string; name: string };
  uploadedBy?: { name: string };
}

export interface AdminQuestion {
  _id: string;
  questionText: string;
  year?: number;
  difficulty?: string;
  isPublished?: boolean;
  examId?: { name: string; _id?: string };
  subjectId?: { name: string; _id?: string };
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export interface Subject {
  _id: string;
  name: string;
  slug: string;
  examId: string;
}

export interface Topic {
  _id: string;
  name: string;
  slug: string;
  subjectId: string;
}
