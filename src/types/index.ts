export type Post = {
  id: string;
  title: string;
  content: string;
  imageUrl?: string | null;
  category?: "chat" | "company";
  authorId: string;
  authorEmail: string | null;
  createdAt: Date;
  commentCount: number;
};

export type Comment = {
  id: string;
  authorId: string;
  authorEmail: string | null;
  content: string;
  createdAt: Date;
  updatedAt?: Date | null;
};

export type UserProfile = {
  id: string;
  email: string | null;
  nickname: string | null;
  bio?: string | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
};

