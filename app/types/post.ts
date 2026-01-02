export type Post = {
  id: string;
  authorId: string;
  content: string;
  createdAt: string; // ISO
  likes?: number;
};