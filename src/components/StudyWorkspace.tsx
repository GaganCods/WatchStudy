import React, { useState, useEffect } from "react";
import { useAppStore } from "../context/AppContext";
import { VideoPlayer } from "./VideoPlayer";
import { LectureList } from "./LectureList";
import { NotesPanel } from "./NotesPanel";
import { BookmarksPanel } from "./BookmarksPanel";
import { ListVideo, FileText, Bookmark, BookOpen, AlertCircle, RefreshCw } from "lucide-react";

export const StudyWorkspace: React.FC = () => {
  const {
    courses,
    activeCourseId,
    activeLectureId,
    setActiveLectureId,
    updateLectureProgress,
    toggleLectureCompletion,
  } = useAppStore();

  // Desktop active tab inside the right panel
  const [rightPanelTab, setRightPanelTab] = useState<"lectures" | "notes" | "bookmarks">("lectures");

  const course = courses.find((c) => c.id === activeCourseId);
  const activeLecture = course?.lectures.find((l) => l.id === activeLectureId);

  // Auto-set first lecture if not set
  useEffect(() => {
    if (course && !activeLectureId && course.lectures.length > 0) {
      setActiveLectureId(course.lectures[0].id);
    }
  }, [course, activeLectureId]);

  if (!course) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center h-[70vh] select-none">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h3 className="font-sans font-bold text-gray-800 dark:text-gray-100">Course not found</h3>
        <p className="font-sans text-xs text-gray-400 mt-1 max-w-sm">
          Please select a valid course from your Library or paste a link on the Home page.
        </p>
      </div>
    );
  }

  const handleProgressUpdate = (currentTime: number, duration: number) => {
    if (!activeCourseId || !activeLectureId) return;
    const percent = Math.min(100, Math.round((currentTime / duration) * 100));
    // Continuously update position and percentage
    updateLectureProgress(activeCourseId, activeLectureId, currentTime, percent);
  };

  const handleVideoEnded = () => {
    if (!activeCourseId || !activeLectureId) return;
    // Mark as 100% and completed
    updateLectureProgress(activeCourseId, activeLectureId, 0, 100, true);

    // Auto-advance to the next lecture if available
    const idx = course.lectures.findIndex((l) => l.id === activeLectureId);
    if (idx !== -1 && idx < course.lectures.length - 1) {
      const nextLec = course.lectures[idx + 1];
      setActiveLectureId(nextLec.id);
    }
  };

  const handleSelectLecture = (lec: any) => {
    setActiveLectureId(lec.id);
  };

  const handleToggleComplete = (lectureId: string) => {
    toggleLectureCompletion(course.id, lectureId);
  };

  const tabs = [
    { id: "lectures", label: "Lectures", icon: ListVideo },
    { id: "notes", label: "Notes", icon: FileText },
    { id: "bookmarks", label: "Bookmarks", icon: Bookmark },
  ] as const;

  return (
    <div className="flex-1 flex flex-col lg:flex-row gap-6 p-4 md:p-6 lg:p-8 overflow-hidden h-[calc(100vh-4rem)] select-none">
      {/* Left Area: Video Player & Lecture Title */}
      <div className="flex-1 flex flex-col gap-4 min-w-0 overflow-y-auto">
        {activeLecture ? (
          <div className="space-y-4">
            {/* Embedded YouTube Player */}
            <VideoPlayer
              videoId={activeLecture.id}
              lastPosition={activeLecture.lastPosition || 0}
              onProgressUpdate={handleProgressUpdate}
              onVideoEnded={handleVideoEnded}
            />

            {/* Lecture Meta */}
            <div className="p-4 md:p-5 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-widest bg-gray-50 dark:bg-gray-900 px-2 py-0.5 rounded border border-gray-100 dark:border-transparent">
                  Lecture {activeLecture.index} of {course.lectures.length}
                </span>
                {activeLecture.completed && (
                  <span className="font-sans text-[10px] text-green-600 bg-green-50 dark:bg-green-950/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                    Completed
                  </span>
                )}
              </div>
              <h1 className="font-sans font-bold text-base md:text-lg text-gray-900 dark:text-white leading-snug">
                {activeLecture.title}
              </h1>
              <p className="font-sans text-[11px] text-gray-400 dark:text-gray-500">
                Source: <a href={course.url} target="_blank" rel="noopener noreferrer" className="hover:underline text-[#FF6B00]">YouTube Playlist</a>
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center aspect-video rounded-2xl bg-gray-50 dark:bg-gray-900 border border-dashed border-gray-200 dark:border-gray-700 p-6 text-center">
            <BookOpen className="h-10 w-10 text-gray-300 dark:text-gray-600 mb-2 stroke-1" />
            <p className="font-sans text-xs font-semibold text-gray-500">No active lecture</p>
            <p className="font-sans text-[11px] text-gray-400 max-w-[200px] mt-1 leading-relaxed">
              Select a lecture from the right panel checklist to start studying.
            </p>
          </div>
        )}
      </div>

      {/* Right Area: Interactive Study panels */}
      <div className="w-full lg:w-[400px] xl:w-[420px] shrink-0 flex flex-col h-[500px] lg:h-full overflow-hidden">
        {/* Navigation Tabs bar */}
        <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-2xl mb-4 border border-gray-200/40 dark:border-transparent">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isTabActive = rightPanelTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setRightPanelTab(tab.id)}
                id={`right-panel-tab-${tab.id}`}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-sans font-bold transition-all cursor-pointer ${
                  isTabActive
                    ? "bg-white dark:bg-gray-800 text-[#FF6B00] shadow-sm"
                    : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Panel Tabs Content */}
        <div className="flex-1 overflow-hidden">
          {rightPanelTab === "lectures" && (
            <LectureList
              lectures={course.lectures}
              activeLectureId={activeLectureId}
              onSelectLecture={handleSelectLecture}
              onToggleComplete={handleToggleComplete}
            />
          )}

          {rightPanelTab === "notes" && activeLectureId && (
            <NotesPanel videoId={activeLectureId} />
          )}

          {rightPanelTab === "bookmarks" && activeLectureId && (
            <BookmarksPanel videoId={activeLectureId} />
          )}

          {rightPanelTab !== "lectures" && !activeLectureId && (
            <div className="flex flex-col items-center justify-center p-8 text-center h-full border border-gray-100 dark:border-gray-700 rounded-2xl bg-white dark:bg-gray-800">
              <AlertCircle className="h-10 w-10 text-gray-300 dark:text-gray-600 mb-2" />
              <p className="font-sans text-xs font-semibold text-gray-500">No lecture selected</p>
              <p className="font-sans text-[11px] text-gray-400 mt-1">
                Please select a lecture first to view or edit notes and bookmarks.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
