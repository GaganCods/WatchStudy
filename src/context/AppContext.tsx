import React, { createContext, useContext, useState, useEffect } from "react";
import { Course, Lecture, Note, Bookmark, BookmarkType, Settings } from "../types";

interface AppContextProps {
  courses: Course[];
  pinnedCourseIds: string[];
  activeCourseId: string | null;
  activeLectureId: string | null;
  notes: Record<string, Note>;
  bookmarks: Bookmark[];
  theme: "light" | "dark" | "system";
  currentTab: "home" | "study" | "history" | "bookmarks" | "settings";
  isLoading: boolean;
  errorMsg: string | null;
  loadCourseFromUrl: (url: string) => Promise<Course | null>;
  deleteCourse: (courseId: string) => void;
  togglePinCourse: (courseId: string) => void;
  updateLectureProgress: (courseId: string, lectureId: string, lastPosition: number, progress: number, completed?: boolean) => void;
  toggleLectureCompletion: (courseId: string, lectureId: string) => void;
  saveNote: (videoId: string, content: string) => void;
  addBookmark: (videoId: string, timestamp: number, label: string, type: BookmarkType, note?: string) => void;
  deleteBookmark: (bookmarkId: string) => void;
  updateBookmark: (bookmarkId: string, label: string, type: BookmarkType, note?: string) => void;
  setTheme: (theme: "light" | "dark" | "system") => void;
  setCurrentTab: (tab: "home" | "study" | "history" | "bookmarks" | "settings") => void;
  setActiveCourseId: (id: string | null) => void;
  setActiveLectureId: (id: string | null) => void;
  clearAllData: () => void;
  exportData: () => void;
  importData: (jsonData: string) => boolean;
  getStorageUsage: () => { used: string; percent: number };
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export function useAppStore() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppStore must be used within an AppStateProvider");
  }
  return context;
}

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial values from localStorage
  const [courses, setCourses] = useState<Course[]>(() => {
    const raw = localStorage.getItem("learnstudy_courses");
    return raw ? JSON.parse(raw) : [];
  });

  const [pinnedCourseIds, setPinnedCourseIds] = useState<string[]>(() => {
    const raw = localStorage.getItem("learnstudy_pinned_courses");
    return raw ? JSON.parse(raw) : [];
  });

  const [activeCourseId, setActiveCourseId] = useState<string | null>(() => {
    return localStorage.getItem("learnstudy_active_course_id") || null;
  });

  const [activeLectureId, setActiveLectureId] = useState<string | null>(() => {
    return localStorage.getItem("learnstudy_active_lecture_id") || null;
  });

  const [notes, setNotes] = useState<Record<string, Note>>(() => {
    const raw = localStorage.getItem("learnstudy_notes");
    return raw ? JSON.parse(raw) : {};
  });

  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => {
    const raw = localStorage.getItem("learnstudy_bookmarks");
    return raw ? JSON.parse(raw) : [];
  });

  const [theme, setThemeState] = useState<"light" | "dark" | "system">(() => {
    return (localStorage.getItem("learnstudy_theme") as any) || "system";
  });

  const [currentTab, setCurrentTab] = useState<"home" | "study" | "history" | "bookmarks" | "settings">(() => {
    return (localStorage.getItem("learnstudy_current_tab") as any) || "home";
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem("learnstudy_courses", JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem("learnstudy_pinned_courses", JSON.stringify(pinnedCourseIds));
  }, [pinnedCourseIds]);

  useEffect(() => {
    if (activeCourseId) {
      localStorage.setItem("learnstudy_active_course_id", activeCourseId);
    } else {
      localStorage.removeItem("learnstudy_active_course_id");
    }
  }, [activeCourseId]);

  useEffect(() => {
    if (activeLectureId) {
      localStorage.setItem("learnstudy_active_lecture_id", activeLectureId);
    } else {
      localStorage.removeItem("learnstudy_active_lecture_id");
    }
  }, [activeLectureId]);

  useEffect(() => {
    localStorage.setItem("learnstudy_notes", JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem("learnstudy_bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem("learnstudy_theme", theme);
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("learnstudy_current_tab", currentTab);
  }, [currentTab]);

  // Handle system theme changes
  useEffect(() => {
    if (theme === "system") {
      const media = window.matchMedia("(prefers-color-scheme: dark)");
      const listener = () => applyTheme("system");
      media.addEventListener("change", listener);
      return () => media.removeEventListener("change", listener);
    }
  }, [theme]);

  const applyTheme = (selectedTheme: "light" | "dark" | "system") => {
    const root = document.documentElement;
    let isDark = false;
    if (selectedTheme === "system") {
      isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    } else {
      isDark = selectedTheme === "dark";
    }

    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  };

  const setTheme = (newTheme: "light" | "dark" | "system") => {
    setThemeState(newTheme);
  };

  // Helper: extract video ID
  const getVideoId = (url: string): string | null => {
    const reg = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(reg);
    return match ? match[1] : null;
  };

  // Helper: extract playlist ID
  const getPlaylistId = (url: string): string | null => {
    const reg = /[&?]list=([^#\&\?]+)/;
    const match = url.match(reg);
    if (match) return match[1];
    if (url.includes("/playlist")) {
      const reg2 = /list=([^#\&\?]+)/;
      const match2 = url.match(reg2);
      if (match2) return match2[1];
    }
    return null;
  };

  // Main URL Loading function
  const loadCourseFromUrl = async (url: string): Promise<Course | null> => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const playlistId = getPlaylistId(url);
      const videoId = getVideoId(url);

      if (!playlistId && !videoId) {
        throw new Error("Invalid YouTube URL. Please provide a public playlist or video link.");
      }

      // 1. If it's a playlist URL
      if (playlistId) {
        // Check if we already have it
        const existing = courses.find((c) => c.id === playlistId);
        if (existing) {
          // Move to active and return
          setCourses((prev) => [
            existing,
            ...prev.filter((c) => c.id !== playlistId),
          ]);
          setActiveCourseId(playlistId);
          // Set active lecture as first or last watched
          const firstIncomplete = existing.lectures.find((l) => !l.completed) || existing.lectures[0];
          setActiveLectureId(firstIncomplete?.id || null);
          setCurrentTab("study");
          setIsLoading(false);
          return existing;
        }

        // Fetch from API
        const res = await fetch(`/api/playlist?id=${playlistId}`);
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to load YouTube playlist metadata.");
        }

        const data = await res.json();
        const newCourse: Course = {
          id: data.id,
          url: data.url,
          type: "playlist",
          title: data.title,
          thumbnail: data.thumbnail,
          lectures: data.lectures,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        setCourses((prev) => [newCourse, ...prev]);
        setActiveCourseId(newCourse.id);
        setActiveLectureId(newCourse.lectures[0]?.id || null);
        setCurrentTab("study");
        setIsLoading(false);
        return newCourse;
      }

      // 2. If it's a single video URL
      if (videoId) {
        // Check if we already have it
        const existing = courses.find((c) => c.id === videoId);
        if (existing) {
          setCourses((prev) => [
            existing,
            ...prev.filter((c) => c.id !== videoId),
          ]);
          setActiveCourseId(videoId);
          setActiveLectureId(videoId);
          setCurrentTab("study");
          setIsLoading(false);
          return existing;
        }

        // Fetch single video details from our backend API
        const res = await fetch(`/api/video?id=${videoId}`);
        if (!res.ok) {
          throw new Error("Failed to load video metadata from YouTube.");
        }

        const data = await res.json();
        const newCourse: Course = {
          id: videoId,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          type: "video",
          title: data.title || `YouTube Video (${videoId})`,
          thumbnail: data.thumbnail || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
          lectures: [
            {
              id: videoId,
              title: data.title || `YouTube Video (${videoId})`,
              thumbnail: data.thumbnail || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
              duration: "00:00",
              index: 1,
              completed: false,
              progress: 0,
              lastPosition: 0,
            },
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        setCourses((prev) => [newCourse, ...prev]);
        setActiveCourseId(newCourse.id);
        setActiveLectureId(videoId);
        setCurrentTab("study");
        setIsLoading(false);
        return newCourse;
      }

      setIsLoading(false);
      return null;
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong.");
      setIsLoading(false);
      return null;
    }
  };

  const deleteCourse = (courseId: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    setPinnedCourseIds((prev) => prev.filter((id) => id !== courseId));
    if (activeCourseId === courseId) {
      setActiveCourseId(null);
      setActiveLectureId(null);
      setCurrentTab("home");
    }
  };

  const togglePinCourse = (courseId: string) => {
    setPinnedCourseIds((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const updateLectureProgress = (
    courseId: string,
    lectureId: string,
    lastPosition: number,
    progress: number,
    completed?: boolean
  ) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== courseId) return c;
        const lectures = c.lectures.map((l) => {
          if (l.id !== lectureId) return l;
          const isCompleted = completed !== undefined ? completed : (progress >= 90 ? true : l.completed);
          return {
            ...l,
            lastPosition,
            progress: Math.max(l.progress, progress),
            completed: isCompleted,
          };
        });
        return {
          ...c,
          lectures,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const toggleLectureCompletion = (courseId: string, lectureId: string) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== courseId) return c;
        const lectures = c.lectures.map((l) => {
          if (l.id !== lectureId) return l;
          return {
            ...l,
            completed: !l.completed,
            progress: !l.completed ? 100 : l.progress,
          };
        });
        return {
          ...c,
          lectures,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const saveNote = (videoId: string, content: string) => {
    setNotes((prev) => ({
      ...prev,
      [videoId]: {
        id: videoId,
        content,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const addBookmark = (
    videoId: string,
    timestamp: number,
    label: string,
    type: BookmarkType,
    note?: string
  ) => {
    const newBookmark: Bookmark = {
      id: Math.random().toString(36).substring(2, 9),
      videoId,
      timestamp,
      label,
      type,
      note,
    };
    setBookmarks((prev) => [...prev, newBookmark]);
  };

  const deleteBookmark = (bookmarkId: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== bookmarkId));
  };

  const updateBookmark = (
    bookmarkId: string,
    label: string,
    type: BookmarkType,
    note?: string
  ) => {
    setBookmarks((prev) =>
      prev.map((b) =>
        b.id === bookmarkId
          ? { ...b, label, type, note }
          : b
      )
    );
  };

  const clearAllData = () => {
    setCourses([]);
    setPinnedCourseIds([]);
    setActiveCourseId(null);
    setActiveLectureId(null);
    setNotes({});
    setBookmarks([]);
    setCurrentTab("home");
    localStorage.clear();
  };

  const exportData = () => {
    const dataToExport = {
      courses,
      pinnedCourseIds,
      notes,
      bookmarks,
      theme,
      version: "2.0",
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `learnstudy_backup_${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const importData = (jsonData: string): boolean => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.courses) setCourses(parsed.courses);
      if (parsed.pinnedCourseIds) setPinnedCourseIds(parsed.pinnedCourseIds);
      if (parsed.notes) setNotes(parsed.notes);
      if (parsed.bookmarks) setBookmarks(parsed.bookmarks);
      if (parsed.theme) setThemeState(parsed.theme);
      return true;
    } catch (e) {
      console.error("Failed to import data:", e);
      return false;
    }
  };

  const getStorageUsage = () => {
    let totalChars = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        totalChars += key.length + (localStorage.getItem(key)?.length || 0);
      }
    }
    // Estimated 5MB max storage for localStorage in most browsers
    const bytes = totalChars * 2; // UTF-16 characters are 2 bytes
    const kbs = bytes / 1024;
    const limitKb = 5120; // 5MB
    const percent = Math.min(100, Math.round((kbs / limitKb) * 100));
    return {
      used: `${kbs.toFixed(1)} KB`,
      percent,
    };
  };

  return (
    <AppContext.Provider
      value={{
        courses,
        pinnedCourseIds,
        activeCourseId,
        activeLectureId,
        notes,
        bookmarks,
        theme,
        currentTab,
        isLoading,
        errorMsg,
        loadCourseFromUrl,
        deleteCourse,
        togglePinCourse,
        updateLectureProgress,
        toggleLectureCompletion,
        saveNote,
        addBookmark,
        deleteBookmark,
        updateBookmark,
        setTheme,
        setCurrentTab,
        setActiveCourseId,
        setActiveLectureId,
        clearAllData,
        exportData,
        importData,
        getStorageUsage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
