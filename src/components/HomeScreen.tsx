import React, { useState } from "react";
import { useAppStore } from "../context/AppContext";
import {
  GraduationCap,
  Play,
  History,
  Trash2,
  Pin,
  ArrowRight,
  BookOpen,
  Bookmark,
  FileText,
  TrendingUp,
} from "lucide-react";

export const HomeScreen: React.FC = () => {
  const {
    courses,
    pinnedCourseIds,
    loadCourseFromUrl,
    deleteCourse,
    togglePinCourse,
    setActiveCourseId,
    setActiveLectureId,
    setCurrentTab,
    isLoading,
    errorMsg,
  } = useAppStore();

  const [urlInput, setUrlInput] = useState("");

  const handleLoad = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    const course = await loadCourseFromUrl(urlInput);
    if (course) {
      setUrlInput("");
    }
  };

  const resumeCourse = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;

    setActiveCourseId(courseId);
    // Find first incomplete lecture, or fallback to first lecture
    const resumeLec = course.lectures.find((l) => !l.completed) || course.lectures[0];
    setActiveLectureId(resumeLec?.id || null);
    setCurrentTab("study");
  };

  // Sort: Pinned first, then by last opened (updatedAt or createdAt)
  const sortedCourses = [...courses].sort((a, b) => {
    const aPinned = pinnedCourseIds.includes(a.id);
    const bPinned = pinnedCourseIds.includes(b.id);
    if (aPinned && !bPinned) return -1;
    if (!aPinned && bPinned) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  const getCourseCompletion = (course: any) => {
    const total = course.lectures.length;
    if (total === 0) return 0;
    const completed = course.lectures.filter((l: any) => l.completed).length;
    return Math.round((completed / total) * 100);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-12 select-none">
      {/* Hero Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex p-3 bg-[#FF6B00]/10 text-[#FF6B00] rounded-2xl mb-2">
          <GraduationCap className="h-10 w-10" />
        </div>
        <h1 className="font-sans font-bold text-3xl md:text-4xl tracking-tight text-gray-900 dark:text-white leading-tight">
          LearnStudy
        </h1>
        <p className="font-sans text-sm md:text-base text-gray-500 dark:text-gray-400 max-w-xl mx-auto leading-relaxed">
          Study from YouTube lectures distraction-free. No advertisements, no log-in, no rabbit holes. Just pure learning.
        </p>
      </div>

      {/* Input Form */}
      <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-3xl border border-gray-100 dark:border-gray-700/60 shadow-xl shadow-gray-100/10 dark:shadow-none max-w-2xl mx-auto relative overflow-hidden">
        <form onSubmit={handleLoad} className="space-y-4">
          <label className="font-sans font-bold text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider block">
            Paste YouTube Playlist or Video Link
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              disabled={isLoading}
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://www.youtube.com/playlist?list=... or https://youtu.be/..."
              className="flex-1 px-5 py-3.5 font-sans text-sm border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-[#FF6B00]/15 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 transition-all duration-150"
              id="youtube-url-paste-input"
            />
            <button
              type="submit"
              disabled={isLoading || !urlInput.trim()}
              id="btn-load-course"
              className="px-6 py-3.5 font-sans font-bold text-sm bg-[#FF6B00] text-white rounded-2xl hover:bg-[#FF6B00]/95 focus:outline-none focus:ring-4 focus:ring-[#FF6B00]/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#FF6B00]/15 flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"></div>
                  <span>Loading Course...</span>
                </>
              ) : (
                <>
                  <span>Start Learning</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {errorMsg && (
          <div className="mt-4 p-4 rounded-xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-xs leading-relaxed font-sans border border-red-100 dark:border-red-900/40">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Skeletons while Loading */}
      {isLoading && (
        <div className="space-y-4 max-w-2xl mx-auto">
          <div className="h-6 bg-gray-100 dark:bg-gray-800 w-1/4 rounded-md animate-pulse" />
          <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 flex gap-4 animate-pulse">
            <div className="w-24 aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg" />
            <div className="flex-1 space-y-3 py-1">
              <div className="h-4 bg-gray-100 dark:bg-gray-700 w-2/3 rounded" />
              <div className="h-3 bg-gray-100 dark:bg-gray-700 w-1/3 rounded" />
            </div>
          </div>
        </div>
      )}

      {/* Recent Studies / Course History */}
      {!isLoading && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-sans font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
              <History className="h-5 w-5 text-gray-400" />
              <span>Recently Studied</span>
            </h2>
            {courses.length > 0 && (
              <button
                onClick={() => setCurrentTab("history")}
                id="view-all-history-link"
                className="font-sans text-xs font-semibold text-[#FF6B00] hover:underline"
              >
                View all Library
              </button>
            )}
          </div>

          {sortedCourses.length === 0 ? (
            <div className="text-center py-12 px-6 rounded-3xl bg-gray-50/50 dark:bg-gray-800/30 border border-dashed border-gray-200 dark:border-gray-700/80 max-w-md mx-auto">
              <BookOpen className="h-10 w-10 text-gray-300 dark:text-gray-600 mx-auto mb-3 stroke-1" />
              <p className="font-sans text-sm font-semibold text-gray-500 dark:text-gray-400">
                Your Library is Empty
              </p>
              <p className="font-sans text-xs text-gray-400 dark:text-gray-500 mt-1 max-w-[250px] mx-auto leading-relaxed">
                Paste a public YouTube lecture video or playlist URL above to bootstrap your distraction-free study room.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedCourses.slice(0, 4).map((course) => {
                const completion = getCourseCompletion(course);
                const isPinned = pinnedCourseIds.includes(course.id);
                return (
                  <div
                    key={course.id}
                    id={`recent-course-card-${course.id}`}
                    className="flex gap-4 p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 hover:shadow-md transition-all group relative"
                  >
                    {/* Thumbnail */}
                    <div className="relative w-24 aspect-video rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-900 shrink-0 border border-gray-100 dark:border-gray-800">
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 font-mono text-[9px] bg-black/75 px-1.5 py-0.5 rounded text-white font-medium uppercase">
                        {course.type}
                      </span>
                    </div>

                    {/* Meta */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          {isPinned && (
                            <Pin className="h-3 w-3 text-[#FF6B00] fill-[#FF6B00]/20" />
                          )}
                          <span className="font-mono text-[9px] text-gray-400 dark:text-gray-500 uppercase tracking-widest font-bold">
                            {course.lectures.length} Lectures
                          </span>
                        </div>
                        <h3 className="font-sans font-bold text-xs text-gray-800 dark:text-gray-100 truncate group-hover:text-[#FF6B00] transition-colors leading-snug">
                          {course.title}
                        </h3>
                      </div>

                      <div className="space-y-1.5 mt-2">
                        {/* Progress Indicator */}
                        <div className="flex items-center justify-between font-mono text-[10px] text-gray-400 dark:text-gray-500">
                          <span>Progress</span>
                          <span>{completion}%</span>
                        </div>
                        <div className="w-full h-1 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-green-500 transition-all duration-300"
                            style={{ width: `${completion}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Floating Controls */}
                    <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => togglePinCourse(course.id)}
                        className={`p-1.5 rounded-lg border ${
                          isPinned
                            ? "bg-[#FF6B00]/10 text-[#FF6B00] border-[#FF6B00]/20"
                            : "bg-white dark:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 border-gray-100 dark:border-gray-700"
                        }`}
                        title="Pin course"
                      >
                        <Pin className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deleteCourse(course.id)}
                        className="p-1.5 rounded-lg bg-white dark:bg-gray-800 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 border border-gray-100 dark:border-gray-700"
                        title="Delete from history"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Resume watching link overlay */}
                    <div
                      onClick={() => resumeCourse(course.id)}
                      className="absolute inset-0 cursor-pointer rounded-2xl z-0"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Feature Bento Grid Banner */}
      <div className="space-y-4">
        <h3 className="font-sans font-bold text-xs text-gray-400 dark:text-gray-500 uppercase tracking-widest text-center">
          Engineered for Deep Work
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-between h-32 select-none">
            <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded-xl text-blue-500 w-fit">
              <Play className="h-4.5 w-4.5" />
            </div>
            <div>
              <h4 className="font-sans font-bold text-xs text-gray-900 dark:text-white leading-none">
                Zero Ads Player
              </h4>
              <p className="font-sans text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                Distraction-free focus with absolute content containment.
              </p>
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-between h-32 select-none">
            <div className="p-2 bg-purple-50 dark:bg-purple-950/30 rounded-xl text-purple-500 w-fit">
              <Bookmark className="h-4.5 w-4.5" />
            </div>
            <div>
              <h4 className="font-sans font-bold text-xs text-gray-900 dark:text-white leading-none">
                Smart Bookmarks
              </h4>
              <p className="font-sans text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                Save timestamp formulas, definitions, questions, revisions.
              </p>
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-between h-32 select-none">
            <div className="p-2 bg-amber-50 dark:bg-amber-950/30 rounded-xl text-amber-500 w-fit">
              <FileText className="h-4.5 w-4.5" />
            </div>
            <div>
              <h4 className="font-sans font-bold text-xs text-gray-900 dark:text-white leading-none">
                Interactive Notes
              </h4>
              <p className="font-sans text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                Take organized Markdown notes matching your syllabus.
              </p>
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-between h-32 select-none">
            <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded-xl text-green-500 w-fit">
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
            <div>
              <h4 className="font-sans font-bold text-xs text-gray-900 dark:text-white leading-none">
                Continuous Progress
              </h4>
              <p className="font-sans text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                Auto-save watch history, percentage levels, resume state.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
