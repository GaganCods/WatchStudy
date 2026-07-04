import React, { useState } from "react";
import { useAppStore } from "../context/AppContext";
import { Bookmark, BookmarkType } from "../types";
import { Search, Bookmark as BookmarkIcon, Play, Trash2, ArrowRight } from "lucide-react";

export const BookmarksScreen: React.FC = () => {
  const { bookmarks, courses, deleteBookmark, setActiveCourseId, setActiveLectureId, setCurrentTab } = useAppStore();
  const [searchQuery, setSearchQuery] = useState("");

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
      return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  // Find a bookmark's source course & lecture title
  const getBookmarkContext = (b: Bookmark) => {
    let courseTitle = "Unknown Course";
    let lectureTitle = "Unknown Lecture";
    let courseId = "";
    
    for (const c of courses) {
      const lec = c.lectures.find((l) => l.id === b.videoId);
      if (lec) {
        courseTitle = c.title;
        lectureTitle = lec.title;
        courseId = c.id;
        break;
      }
    }
    return { courseTitle, lectureTitle, courseId };
  };

  const handleJumpToBookmark = (b: Bookmark) => {
    const ctx = getBookmarkContext(b);
    if (!ctx.courseId) return;

    setActiveCourseId(ctx.courseId);
    setActiveLectureId(b.videoId);
    setCurrentTab("study");

    // Seek trigger on load
    setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("learnstudy_seek", {
          detail: { seconds: b.timestamp },
        })
      );
    }, 800); // Wait for the player to boot and listen
  };

  const filteredBookmarks = bookmarks.filter((b) => {
    const ctx = getBookmarkContext(b);
    const query = searchQuery.toLowerCase();
    return (
      b.label.toLowerCase().includes(query) ||
      (b.note && b.note.toLowerCase().includes(query)) ||
      b.type.toLowerCase().includes(query) ||
      ctx.courseTitle.toLowerCase().includes(query) ||
      ctx.lectureTitle.toLowerCase().includes(query)
    );
  });

  const categoryColors: Record<BookmarkType, string> = {
    General: "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-800/30",
    Formula: "bg-red-50 text-red-600 border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-800/30",
    Definition: "bg-purple-50 text-purple-600 border-purple-100 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-800/30",
    Example: "bg-green-50 text-green-600 border-green-100 dark:bg-green-950/20 dark:text-green-400 dark:border-green-800/30",
    Revision: "bg-orange-50 text-orange-600 border-orange-100 dark:bg-orange-950/20 dark:text-orange-400 dark:border-orange-800/30",
    Question: "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-800/30",
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 space-y-6 select-none">
      {/* Title block */}
      <div>
        <h2 className="font-sans font-bold text-xl text-gray-900 dark:text-white">
          Saved Bookmarks ({bookmarks.length})
        </h2>
        <p className="font-sans text-xs text-gray-400 dark:text-gray-500 mt-1">
          Review all timestamp definitions, formulas, and questions across your library.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search bookmarks by label, note, course, or lecture..."
          className="w-full pl-11 pr-5 py-3 font-sans text-xs border border-gray-100 dark:border-gray-700 rounded-xl focus:outline-none focus:border-[#FF6B00] bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100"
          id="bookmarks-search-input"
        />
      </div>

      {/* Bookmarks list */}
      {filteredBookmarks.length === 0 ? (
        <div className="text-center py-20 bg-gray-50/50 dark:bg-gray-800/30 rounded-2xl border border-dashed border-gray-100 dark:border-gray-700">
          <BookmarkIcon className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3 stroke-1" />
          <p className="font-sans text-sm font-semibold text-gray-500">No bookmarks saved</p>
          <p className="font-sans text-xs text-gray-400 mt-1">
            Open a lecture in the Study Room and press <kbd className="font-mono bg-gray-100 dark:bg-gray-700 px-1 py-0.5 rounded text-[11px]">Ctrl+B</kbd> to bookmark an important timestamp.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {filteredBookmarks.map((b) => {
            const ctx = getBookmarkContext(b);
            const cols = categoryColors[b.type] || categoryColors.General;

            return (
              <div
                key={b.id}
                id={`global-bookmark-item-${b.id}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 hover:shadow-sm transition-all group gap-4"
              >
                {/* Info block */}
                <div className="flex gap-4 min-w-0 flex-1">
                  {/* Seek Button */}
                  <button
                    onClick={() => handleJumpToBookmark(b)}
                    className="h-12 w-16 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 hover:bg-[#FF6B00]/10 hover:text-[#FF6B00] hover:border-[#FF6B00]/30 text-gray-600 dark:text-gray-300 transition-all flex flex-col items-center justify-center gap-1 shrink-0 cursor-pointer shadow-sm"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span className="font-mono text-[10px] font-bold">
                      {formatTime(b.timestamp)}
                    </span>
                  </button>

                  {/* Text meta */}
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-sans font-bold text-xs text-gray-800 dark:text-gray-100 truncate">
                        {b.label}
                      </h3>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-sans font-bold border ${cols}`}>
                        {b.type}
                      </span>
                    </div>

                    <p className="font-sans text-[10px] text-gray-400 dark:text-gray-500 font-semibold truncate">
                      {ctx.courseTitle} • {ctx.lectureTitle}
                    </p>

                    {b.note && (
                      <p className="font-sans text-xs text-gray-400 dark:text-gray-400 mt-1 leading-relaxed line-clamp-2 bg-gray-50/50 dark:bg-gray-900/30 p-2 rounded-lg border border-gray-100/50 dark:border-transparent">
                        {b.note}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions group */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    onClick={() => {
                      if (confirm("Are you sure you want to delete this bookmark?")) {
                        deleteBookmark(b.id);
                      }
                    }}
                    className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 border border-transparent hover:border-red-100/30 transition-all"
                    title="Delete bookmark"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleJumpToBookmark(b)}
                    className="flex items-center gap-1.5 px-4.5 py-2 text-xs font-sans font-bold bg-[#FF6B00]/10 hover:bg-[#FF6B00] text-[#FF6B00] hover:text-white rounded-xl transition-all shadow-sm cursor-pointer border border-[#FF6B00]/15"
                  >
                    <span>Play Lecture</span>
                    <ArrowRight className="h-3.5 w-3.5" />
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
