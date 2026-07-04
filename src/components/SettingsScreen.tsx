import React, { useRef, useState } from "react";
import { useAppStore } from "../context/AppContext";
import {
  Sun,
  Moon,
  Laptop,
  Trash2,
  Download,
  Upload,
  HardDrive,
  Info,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

export const SettingsScreen: React.FC = () => {
  const {
    theme,
    setTheme,
    clearAllData,
    exportData,
    importData,
    getStorageUsage,
  } = useAppStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<"idle" | "success" | "error">("idle");
  const storage = getStorageUsage();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = importData(content);
      if (success) {
        setImportStatus("success");
        setTimeout(() => setImportStatus("idle"), 3000);
      } else {
        setImportStatus("error");
        setTimeout(() => setImportStatus("idle"), 3000);
      }
    };
    reader.readAsText(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 space-y-8 select-none">
      {/* Header */}
      <div>
        <h2 className="font-sans font-bold text-xl text-gray-900 dark:text-white">
          Settings & Controls
        </h2>
        <p className="font-sans text-xs text-gray-400 dark:text-gray-500 mt-1">
          Customize system preferences, export backups, or hard-reset cache.
        </p>
      </div>

      <div className="space-y-6">
        {/* Theme Preferences */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-5 space-y-4">
          <h3 className="font-sans font-bold text-sm text-gray-800 dark:text-white flex items-center gap-2">
            <Sun className="h-4 w-4 text-[#FF6B00]" />
            <span>Theme Preference</span>
          </h3>
          <p className="font-sans text-xs text-gray-400 dark:text-gray-500">
            Set the application's layout appearance. Persisted on refresh.
          </p>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => setTheme("light")}
              className={`flex items-center justify-center gap-2 px-4 py-3 border rounded-xl text-xs font-sans font-bold transition-all ${
                theme === "light"
                  ? "bg-[#FF6B00]/5 text-[#FF6B00] border-[#FF6B00]"
                  : "bg-gray-50 dark:bg-gray-900 text-gray-500 border-gray-200/50 dark:border-gray-700/50 hover:bg-gray-100"
              }`}
            >
              <Sun className="h-4 w-4" />
              <span>Light Mode</span>
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={`flex items-center justify-center gap-2 px-4 py-3 border rounded-xl text-xs font-sans font-bold transition-all ${
                theme === "dark"
                  ? "bg-[#FF6B00]/5 text-[#FF6B00] border-[#FF6B00]"
                  : "bg-gray-50 dark:bg-gray-900 text-gray-500 border-gray-200/50 dark:border-gray-700/50 hover:bg-gray-100"
              }`}
            >
              <Moon className="h-4 w-4" />
              <span>Dark Mode</span>
            </button>
            <button
              onClick={() => setTheme("system")}
              className={`flex items-center justify-center gap-2 px-4 py-3 border rounded-xl text-xs font-sans font-bold transition-all ${
                theme === "system"
                  ? "bg-[#FF6B00]/5 text-[#FF6B00] border-[#FF6B00]"
                  : "bg-gray-50 dark:bg-gray-900 text-gray-500 border-gray-200/50 dark:border-gray-700/50 hover:bg-gray-100"
              }`}
            >
              <Laptop className="h-4 w-4" />
              <span>System</span>
            </button>
          </div>
        </div>

        {/* Data Sync & Backups */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-5 space-y-4">
          <h3 className="font-sans font-bold text-sm text-gray-800 dark:text-white flex items-center gap-2">
            <Download className="h-4 w-4 text-[#FF6B00]" />
            <span>Data Backups & Migration</span>
          </h3>
          <p className="font-sans text-xs text-gray-400 dark:text-gray-500 leading-relaxed">
            Move your notes, bookmarks, and course syllabus to another computer, or save a hard backup offline. No servers are used.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={exportData}
              id="settings-export-btn"
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:text-white hover:bg-[#FF6B00] hover:border-[#FF6B00] bg-gray-50 dark:bg-gray-900 rounded-xl text-xs font-sans font-bold transition-all cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Export Offline Backup</span>
            </button>

            <button
              onClick={triggerFileInput}
              id="settings-import-btn"
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:text-white hover:bg-[#FF6B00] hover:border-[#FF6B00] bg-gray-50 dark:bg-gray-900 rounded-xl text-xs font-sans font-bold transition-all cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              <span>Import Offline Backup</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />
          </div>

          {importStatus === "success" && (
            <div className="flex items-center gap-2 p-3 text-xs text-green-600 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-100 dark:border-green-900/30 font-sans">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>Import successful! Your library, notes, and progress have been restored.</span>
            </div>
          )}

          {importStatus === "error" && (
            <div className="flex items-center gap-2 p-3 text-xs text-red-600 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-100 dark:border-red-900/30 font-sans">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>Import failed. Invalid backup file format.</span>
            </div>
          )}
        </div>

        {/* Local Storage Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-5 space-y-4">
          <h3 className="font-sans font-bold text-sm text-gray-800 dark:text-white flex items-center gap-2">
            <HardDrive className="h-4 w-4 text-[#FF6B00]" />
            <span>Storage Usage</span>
          </h3>
          <p className="font-sans text-xs text-gray-400 dark:text-gray-500">
            LearnStudy saves all progress, bookmarks, and checklists locally using your browser's Local Cache.
          </p>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-gray-400 dark:text-gray-500">
              <span>Local Storage space</span>
              <span>{storage.used} / 5.0 MB ({storage.percent}%)</span>
            </div>
            <div className="w-full h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all duration-300"
                style={{ width: `${storage.percent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Factory Reset controls */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-red-100 dark:border-red-950/20 p-5 space-y-4">
          <h3 className="font-sans font-bold text-sm text-red-600 flex items-center gap-2">
            <Trash2 className="h-4 w-4" />
            <span>Danger Zone</span>
          </h3>
          <p className="font-sans text-xs text-gray-400 dark:text-gray-500 leading-relaxed">
            Perform a hard factory reset. This will wipe out all loaded playlist histories, bookmarks, and all interactive lecture notes forever.
          </p>

          <button
            onClick={() => {
              if (
                confirm(
                  "CRITICAL WARNING: This will permanently delete your entire study library, all watch progress, all saved bookmarks, and all interactive notes! This action is irreversible. Are you absolutely sure?"
                )
              ) {
                clearAllData();
                alert("LearnStudy has been reset to defaults.");
              }
            }}
            id="settings-reset-cache-btn"
            className="flex items-center justify-center gap-2 px-4 py-3 bg-red-50 hover:bg-red-500 border border-red-100 text-red-600 hover:text-white rounded-xl text-xs font-sans font-bold transition-all w-full sm:w-fit cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            <span>Reset cache & wipe out data</span>
          </button>
        </div>

        {/* About learnstudy */}
        <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl flex items-start gap-3 border border-gray-100 dark:border-transparent select-none">
          <Info className="h-5 w-5 text-gray-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-sans font-bold text-xs text-gray-700 dark:text-gray-300">
              About LearnStudy
            </h4>
            <p className="font-sans text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed">
              Designed as a distraction-free environment for students and engineers to study deep lectures without external algorithm-driven sidebars. Built with native secure Local Storage protocols.
            </p>
            <div className="flex items-center gap-1 text-[10px] font-mono text-green-500 dark:text-green-400 font-bold uppercase pt-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Secure Local-Only Execution</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
