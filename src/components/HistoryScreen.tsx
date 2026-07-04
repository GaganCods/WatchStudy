import React, { useState } from "react";
import { useAppStore } from "../context/AppContext";
import { Course } from "../types";
import { Search, Pin, Trash2, ArrowRight, BookOpen, Clock, Play } from "lucide-react";

export const HistoryScreen: React.FC = () => {
  const {
    courses,
    pinnedCourseIds,
    deleteCourse,
    togglePinCourse,
    setActiveCourseId,
    setActiveLectureId,
    setCurrentTab,
  } = useAppStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"recent" | "progress" | "title">("recent");

  const getCourseCompletion = (course: Course) => {
    const total = course.lectures.length;
    if (total === 0) return 0;
    const completed = course.lectures.filter((l) => l.completed).length;
    return Math.round((completed / total) * 100);
  };

  const resumeCourse = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;

    setActiveCourseId(courseId);
    const resumeLec = course.lectures.find((l) => !l.completed) || course.lectures[0];
    setActiveLectureId(resumeLec?.id || null);
    setCurrentTab("study");
  };

  // Filter & Search
  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sort: Pinned items are always kept at the top
  const sortedCourses = [...filteredCourses].sort((a, b) => {
    const aPinned = pinnedCourseIds.includes(a.id);
    const bPinned = pinnedCourseIds.includes(b.id);
    if (aPinned && !bPinned) return -1;
    if (!aPinned && bPinned) return 1;

    if (sortBy === "title") {
      return a.title.localeCompare(b.title);
    }
    if (sortBy === "progress") {
      return getCourseCompletion(b) - getCourseCompletion(a);
    }
    // "recent" by default
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-6 space-y-6 select-none">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans font-bold text-xl text-gray-900 dark:text-white">
            Study Library
          </h2>
          <p className="font-sans text-xs text-gray-400 dark:text-gray-500 mt-1">
            Manage your loaded courses, review progress levels, and resume watching.
          </p>
        </div>

        {/* Sorting controls */}
        <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl self-start">
          <button
            onClick={() => setSortBy("recent")}
            className={`px-3 py-1.5 font-sans text-xs font-semibold rounded-lg transition-all ${
              sortBy === "recent"
                ? "bg-white dark:bg-gray-700 text-gray-800 dark:text-white shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Recent
          </button>
          <button
            onClick={() => setSortBy("progress")}
            className={`px-3 py-1.5 font-sans text-xs font-semibold rounded-lg transition-all ${
              sortBy === "progress"
                ? "bg-white dark:bg-gray-700 text-gray-800 dark:text-white shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Progress
          </button>
          <button
            onClick={() => setSortBy("title")}
            className={`px-3 py-1.5 font-sans text-xs font-semibold rounded-lg transition-all ${
              sortBy === "title"
                ? "bg-white dark:bg-gray-700 text-gray-800 dark:text-white shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Title
          </button>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search courses by title..."
          className="w-full pl-11 pr-5 py-3 font-sans text-xs border border-gray-100 dark:border-gray-700 rounded-xl focus:outline-none focus:border-[#FF6B00] bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100"
          id="course-search-library-input"
        />
      </div>

      {/* Grid List */}
      {sortedCourses.length === 0 ? (
        <div className="text-center py-20 bg-gray-50/50 dark:bg-gray-800/30 rounded-2xl border border-dashed border-gray-100 dark:border-gray-700">
          <BookOpen className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3 stroke-1" />
          <p className="font-sans text-sm font-semibold text-gray-500">No courses match your query</p>
          <p className="font-sans text-xs text-gray-400 mt-1">
            Try tweaking your keywords or load a new course on the Home tab.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sortedCourses.map((course) => {
            const completion = getCourseCompletion(course);
            const isPinned = pinnedCourseIds.includes(course.id);
            const totalLectures = course.lectures.length;
            const completedLectures = course.lectures.filter((l) => l.completed).length;

            return (
              <div
                key={course.id}
                id={`library-card-${course.id}`}
                className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm hover:shadow-md transition-all group flex flex-col justify-between overflow-hidden relative"
              >
                {/* Thumbnail Block */}
                <div className="relative aspect-video w-full bg-gray-100 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {/* Category overlay */}
                  <span className="absolute top-3 left-3 font-mono text-[9px] bg-black/75 px-2 py-0.5 rounded text-white font-bold uppercase tracking-wider">
                    {course.type}
                  </span>

                  {/* Actions buttons */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => togglePinCourse(course.id)}
                      className={`p-1.5 rounded-lg border ${
                        isPinned
                          ? "bg-[#FF6B00] text-white border-transparent"
                          : "bg-white/90 dark:bg-gray-800/90 text-gray-500 hover:text-gray-900 border-transparent shadow"
                      }`}
                      title={isPinned ? "Unpin course" : "Pin course"}
                    >
                      <Pin className="h-3.5 w-3.5 fill-current" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete "${course.title}" and all its progress history?`)) {
                          deleteCourse(course.id);
                        }
                      }}
                      className="p-1.5 rounded-lg bg-white/90 dark:bg-gray-800/90 text-gray-500 hover:text-red-500 border-transparent shadow"
                      title="Delete course"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3 w-3 text-gray-400" />
                      <span className="font-mono text-[9px] text-gray-400 dark:text-gray-500 font-bold uppercase">
                        Opened {new Date(course.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="font-sans font-bold text-xs text-gray-800 dark:text-gray-100 line-clamp-2 leading-snug group-hover:text-[#FF6B00] transition-colors">
                      {course.title}
                    </h3>
                  </div>

                  <div className="space-y-2">
                    {/* Completion bar */}
                    <div className="flex items-center justify-between text-[10px] text-gray-400 dark:text-gray-500 font-mono">
                      <span>Lectures</span>
                      <span>
                        {completedLectures} / {totalLectures} ({completion}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 transition-all duration-300"
                        style={{ width: `${completion}%` }}
                      />
                    </div>
                  </div>

                  {/* Play Button */}
                  <button
                    onClick={() => resumeCourse(course.id)}
                    id={`btn-resume-course-${course.id}`}
                    className="w-full py-2 bg-gray-50 dark:bg-gray-700/50 hover:bg-[#FF6B00] text-gray-600 dark:text-gray-300 hover:text-white rounded-xl text-xs font-sans font-bold transition-all flex items-center justify-center gap-2 border border-gray-100/50 dark:border-transparent cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Resume Study</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
