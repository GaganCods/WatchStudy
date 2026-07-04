export interface Lecture {
  id: string; // YouTube Video ID
  title: string;
  thumbnail: string;
  duration: string; // e.g. "12:15"
  index: number;
  completed: boolean;
  progress: number; // 0 to 100
  lastPosition: number; // seconds
}

export interface Course {
  id: string; // playlistId or videoId
  url: string;
  type: "playlist" | "video";
  title: string;
  thumbnail: string;
  lectures: Lecture[];
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string; // videoId
  content: string;
  updatedAt: string;
}

export type BookmarkType = "Formula" | "Definition" | "Example" | "Revision" | "Question" | "General";

export interface Bookmark {
  id: string;
  videoId: string;
  timestamp: number; // seconds
  label: string;
  type: BookmarkType;
  note?: string;
}

export interface HistoryItem {
  courseId: string;
  lastOpened: string; // ISO string
  resumeVideoId: string;
  resumeTime: number; // seconds
}

export interface Settings {
  theme: "light" | "dark" | "system";
}
