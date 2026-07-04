import React, { useState, useEffect } from "react";
import { useAppStore } from "../context/AppContext";
import { Bookmark, BookmarkType } from "../types";
import {
  Bookmark as BookmarkIcon,
  Play,
  Trash2,
  Plus,
  X,
  Edit2,
  Tag,
  ChevronRight,
} from "lucide-react";

interface BookmarksPanelProps {
  videoId: string;
}

export const BookmarksPanel: React.FC<BookmarksPanelProps> = ({ videoId }) => {
  const { bookmarks, addBookmark, deleteBookmark, updateBookmark } = useAppStore();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [bookmarkTime, setBookmarkTime] = useState<number | null>(null);
  const [label, setLabel] = useState("");
  const [type, setType] = useState<BookmarkType>("General");
  const [note, setNote] = useState("");

  const activeBookmarks = bookmarks
    .filter((b) => b.videoId === videoId)
    .sort((a, b) => a.timestamp - b.timestamp);

  const categories: BookmarkType[] = [
    "General",
    "Formula",
    "Definition",
    "Example",
    "Revision",
    "Question",
  ];

  // Map categories to color badges
  const categoryColors: Record<BookmarkType, { bg: string; text: string; border: string }> = {
    General: { bg: "bg-blue-50 dark:bg-blue-950/20", text: "text-blue-600 dark:text-blue-400", border: "border-blue-100 dark:border-blue-800/30" },
    Formula: { bg: "bg-red-50 dark:bg-red-950/20", text: "text-red-600 dark:text-red-400", border: "border-red-100 dark:border-red-800/30" },
    Definition: { bg: "bg-purple-50 dark:bg-purple-950/20", text: "text-purple-600 dark:text-purple-400", border: "border-purple-100 dark:border-purple-800/30" },
    Example: { bg: "bg-green-50 dark:bg-green-950/20", text: "text-green-600 dark:text-green-400", border: "border-green-100 dark:border-green-800/30" },
    Revision: { bg: "bg-orange-50 dark:bg-orange-950/20", text: "text-orange-600 dark:text-orange-400", border: "border-orange-100 dark:border-orange-800/30" },
    Question: { bg: "bg-amber-50 dark:bg-amber-950/20", text: "text-amber-600 dark:text-amber-400", border: "border-amber-100 dark:border-amber-800/30" },
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
      return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  // Keyboard shortcut listener for Ctrl+B
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === "b") {
        e.preventDefault();
        requestTimestampAndOpenForm();
      }
    };
    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [videoId]);

  const requestTimestampAndOpenForm = () => {
    window.dispatchEvent(
      new CustomEvent("learnstudy_request_bookmark", {
        detail: {
          callback: (seconds: number) => {
            setBookmarkTime(seconds);
            setLabel("");
            setNote("");
            setType("General");
            setEditingId(null);
            setIsFormOpen(true);
          },
        },
      })
    );
  };

  const handleSeek = (timestamp: number) => {
    window.dispatchEvent(
      new CustomEvent("learnstudy_seek", {
        detail: { seconds: timestamp },
      })
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;

    if (editingId) {
      updateBookmark(editingId, label, type, note);
    } else {
      if (bookmarkTime !== null) {
        addBookmark(videoId, bookmarkTime, label, type, note);
      }
    }

    setIsFormOpen(false);
    setEditingId(null);
    setLabel("");
    setNote("");
    setType("General");
  };

  const handleEditClick = (b: Bookmark) => {
    setEditingId(b.id);
    setBookmarkTime(b.timestamp);
    setLabel(b.label);
    setType(b.type);
    setNote(b.note || "");
    setIsFormOpen(true);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/50 overflow-hidden">
      {/* Tool Header */}
      <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex items-center justify-between select-none">
        <div className="flex items-center gap-2">
          <BookmarkIcon className="h-4 w-4 text-[#FF6B00]" />
          <span className="font-sans font-bold text-xs text-gray-900 dark:text-white">
            Timestamp Bookmarks
          </span>
        </div>
        <button
          onClick={requestTimestampAndOpenForm}
          id="btn-add-bookmark-at-time"
          className="flex items-center gap-1.5 font-sans text-[11px] font-semibold bg-[#FF6B00]/10 text-[#FF6B00] px-2.5 py-1 rounded-lg hover:bg-[#FF6B00]/20 transition-all cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add at Current Time</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Bookmark Form */}
        {isFormOpen && (
          <form
            onSubmit={handleSave}
            className="p-4 rounded-xl border border-[#FF6B00]/20 bg-orange-50/10 dark:bg-gray-900/30 space-y-3 relative"
          >
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="absolute top-2 right-2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-gray-400 dark:text-gray-500">
              <Tag className="h-3 w-3" />
              <span>
                {editingId ? "Edit Bookmark" : "Create Bookmark"} at{" "}
                <span className="text-[#FF6B00]">{bookmarkTime !== null ? formatTime(bookmarkTime) : "0:00"}</span>
              </span>
            </div>

            {/* Label Input */}
            <input
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g., Critical Formula, Core Concept"
              className="w-full px-3 py-2 font-sans text-xs border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-[#FF6B00] bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100"
              autoFocus
              id="bookmark-label-input"
            />

            {/* Optional Note */}
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add optional detail / quick explanation..."
              className="w-full h-16 p-2.5 font-sans text-xs border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-[#FF6B00] bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 resize-none"
            />

            {/* Smart Category Tags */}
            <div className="space-y-1">
              <span className="text-[10px] font-sans text-gray-400 dark:text-gray-500 font-bold block uppercase tracking-wider">
                Category
              </span>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => {
                  const isSelected = type === cat;
                  const cols = categoryColors[cat];
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setType(cat)}
                      className={`px-2 py-1 rounded text-[10px] font-sans font-medium transition-all border ${
                        isSelected
                          ? `${cols.bg} ${cols.text} border-[#FF6B00] scale-105 shadow-sm`
                          : "bg-gray-50 dark:bg-gray-800/40 text-gray-500 dark:text-gray-400 border-gray-200/50 dark:border-gray-700/50 hover:bg-gray-100"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Form actions */}
            <div className="flex gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="font-sans text-[11px] font-semibold text-gray-500 dark:text-gray-400 px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="bookmark-submit-btn"
                className="font-sans text-[11px] font-semibold bg-[#FF6B00] text-white px-4 py-1.5 rounded-lg hover:bg-[#FF6B00]/90 transition-all shadow shadow-[#FF6B00]/10"
              >
                Save Bookmark
              </button>
            </div>
          </form>
        )}

        {/* Bookmarks List */}
        {activeBookmarks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400 select-none">
            <BookmarkIcon className="h-10 w-10 text-gray-300 dark:text-gray-600 mb-2 stroke-1" />
            <p className="font-sans text-xs font-semibold text-gray-500">No bookmarks yet</p>
            <p className="font-sans text-[11px] text-gray-400 mt-1 max-w-[200px] leading-relaxed">
              Create bookmarks to quickly jump back to important timestamps. Press{" "}
              <kbd className="font-mono bg-gray-100 dark:bg-gray-700 px-1 py-0.5 rounded">Ctrl+B</kbd> at any time.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {activeBookmarks.map((b) => {
              const cols = categoryColors[b.type] || categoryColors.General;
              return (
                <div
                  key={b.id}
                  id={`bookmark-item-${b.id}`}
                  className="flex gap-3 p-3 rounded-xl border border-gray-100 dark:border-gray-700/60 hover:bg-gray-50/50 dark:hover:bg-gray-900/10 group relative transition-all"
                >
                  {/* Seek Play Button */}
                  <button
                    onClick={() => handleSeek(b.timestamp)}
                    className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:text-white hover:bg-[#FF6B00] transition-all self-start flex flex-col items-center gap-1 shrink-0"
                    title={`Jump to ${formatTime(b.timestamp)}`}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span className="font-mono text-[9px] font-bold">
                      {formatTime(b.timestamp)}
                    </span>
                  </button>

                  {/* Text Description */}
                  <div className="flex-1 min-w-0 pr-12">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-sans font-semibold text-xs text-gray-800 dark:text-gray-200 truncate">
                        {b.label}
                      </h4>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-sans font-medium border ${cols.bg} ${cols.text} ${cols.border}`}
                      >
                        {b.type}
                      </span>
                    </div>
                    {b.note && (
                      <p className="font-sans text-[11px] text-gray-400 dark:text-gray-400 mt-1 leading-relaxed">
                        {b.note}
                      </p>
                    )}
                  </div>

                  {/* Actions (Floating on hover) */}
                  <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEditClick(b)}
                      className="p-1 rounded text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                      title="Edit Bookmark"
                    >
                      <Edit2 className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm("Are you sure you want to delete this bookmark?")) {
                          deleteBookmark(b.id);
                        }
                      }}
                      className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                      title="Delete Bookmark"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
