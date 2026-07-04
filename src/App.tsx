/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { AppStateProvider, useAppStore } from "./context/AppContext";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { BottomNavigation } from "./components/BottomNavigation";
import { HomeScreen } from "./components/HomeScreen";
import { StudyWorkspace } from "./components/StudyWorkspace";
import { HistoryScreen } from "./components/HistoryScreen";
import { BookmarksScreen } from "./components/BookmarksScreen";
import { SettingsScreen } from "./components/SettingsScreen";
import { ShortcutsHelp } from "./components/ShortcutsHelp";

const AppContent: React.FC = () => {
  const { currentTab, activeCourseId, activeLectureId, setActiveLectureId, courses } = useAppStore();
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

  // Global Keyboard Shortcuts Event Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Skip shortcuts if typing in input elements or textarea
      const targetTag = (e.target as HTMLElement).tagName;
      const isTyping = targetTag === "INPUT" || targetTag === "TEXTAREA" || (e.target as HTMLElement).isContentEditable;

      if (isTyping) {
        // Special case: Esc inside forms should blur and close
        if (e.key === "Escape") {
          (e.target as HTMLElement).blur();
        }
        return;
      }

      // 2. Play/Pause with Space
      if (e.key === " ") {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("learnstudy_playpause"));
        return;
      }

      // 3. Arrow Keys relative seek (±5s)
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("learnstudy_seek_relative", { detail: { seconds: -5 } }));
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("learnstudy_seek_relative", { detail: { seconds: 5 } }));
        return;
      }

      // 4. Next Lecture (N) / Previous Lecture (P)
      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        triggerNextLecture();
        return;
      }
      if (e.key.toLowerCase() === "p") {
        e.preventDefault();
        triggerPrevLecture();
        return;
      }

      // 5. Help Modal toggler (?)
      if (e.key === "?") {
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeCourseId, activeLectureId, courses]);

  // Global listener for Note taker focus shortcut (Ctrl+N) and Bookmark focus (Ctrl+B)
  useEffect(() => {
    const handleCtrlShortcuts = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        const editor = document.getElementById("notes-textarea-input");
        if (editor) {
          editor.focus();
        }
      }
    };
    window.addEventListener("keydown", handleCtrlShortcuts);
    return () => window.removeEventListener("keydown", handleCtrlShortcuts);
  }, []);

  const triggerNextLecture = () => {
    if (!activeCourseId || !activeLectureId) return;
    const course = courses.find((c) => c.id === activeCourseId);
    if (!course) return;

    const idx = course.lectures.findIndex((l) => l.id === activeLectureId);
    if (idx !== -1 && idx < course.lectures.length - 1) {
      setActiveLectureId(course.lectures[idx + 1].id);
    }
  };

  const triggerPrevLecture = () => {
    if (!activeCourseId || !activeLectureId) return;
    const course = courses.find((c) => c.id === activeCourseId);
    if (!course) return;

    const idx = course.lectures.findIndex((l) => l.id === activeLectureId);
    if (idx > 0) {
      setActiveLectureId(course.lectures[idx - 1].id);
    }
  };

  const renderActiveTab = () => {
    switch (currentTab) {
      case "home":
        return <HomeScreen />;
      case "study":
        return <StudyWorkspace />;
      case "history":
        return <HistoryScreen />;
      case "bookmarks":
        return <BookmarksScreen />;
      case "settings":
        return <SettingsScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 text-gray-800 dark:text-gray-100 overflow-hidden relative">
      {/* Desktop Sidebar */}
      <Sidebar onShowShortcuts={() => setIsShortcutsOpen(true)} />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden pb-16 md:pb-0">
        {/* Navigation Header */}
        <Header />

        {/* Content View Area */}
        <main className="flex-1 overflow-y-auto bg-gray-50/50 dark:bg-gray-950/20">
          {renderActiveTab()}
        </main>
      </div>

      {/* Mobile Sticky Navigation bar */}
      <BottomNavigation />

      {/* Shortcuts Overlays */}
      <ShortcutsHelp isOpen={isShortcutsOpen} onClose={() => setIsShortcutsOpen(false)} />
    </div>
  );
};

export default function App() {
  return (
    <AppStateProvider>
      <AppContent />
    </AppStateProvider>
  );
}
