export type Role = "member" | "admin";
export type IdeaStatus = "pending" | "approved" | "rejected" | "archived";

export interface User {
  id: number;
  username: string;
  email: string;
  full_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  role: Role;
  created_at: Date;
}

export interface SessionUser {
  id: number;
  role: Role;
}

export interface Idea {
  id: number;
  user_id: number;
  title: string;
  description: string;
  category: string;
  status: IdeaStatus;
  is_featured: boolean;
  rejection_reason: string | null;
  created_at: Date;
  published_at: Date | null;
  updated_at: Date;
  author: string;
  author_name: string | null;
  author_avatar: string | null;
  votes: number;
  comments: number;
}
