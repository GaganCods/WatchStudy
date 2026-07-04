import React, { useState, useEffect, useRef } from "react";
import { useAppStore } from "../context/AppContext";
import {
  List,
  CheckSquare,
  Bold,
  Italic,
  Code,
  Undo2,
  Redo2,
  Download,
  Trash2,
  FileText,
  Save,
} from "lucide-react";

interface NotesPanelProps {
  videoId: string;
}

export const NotesPanel: React.FC<NotesPanelProps> = ({ videoId }) => {
  const { notes, saveNote } = useAppStore();
  const currentNote = notes[videoId]?.content || "";

  const [text, setText] = useState(currentNote);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Undo / Redo history stacks
  const [history, setHistory] = useState<string[]>([currentNote]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const isLocalUpdateRef = useRef(false);

  // Keep internal text synced with changes from store (e.g., when active lecture changes)
  useEffect(() => {
    setText(currentNote);
    setHistory([currentNote]);
    setHistoryIndex(0);
  }, [videoId, currentNote]);

  // Autosave notes to AppState with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (text !== currentNote) {
        saveNote(videoId, text);
      }
    }, 1000); // 1s autosave debounce

    return () => clearTimeout(timer);
  }, [text, videoId]);

  const updateTextAndHistory = (newVal: string) => {
    setText(newVal);

    // Only add to history if it actually changed and isn't a direct undo/redo operation
    if (isLocalUpdateRef.current) {
      isLocalUpdateRef.current = false;
      return;
    }

    const nextHistory = history.slice(0, historyIndex + 1);
    // Limit history stack size to 50 items
    if (nextHistory[nextHistory.length - 1] !== newVal) {
      const updatedHistory = [...nextHistory, newVal].slice(-50);
      setHistory(updatedHistory);
      setHistoryIndex(updatedHistory.length - 1);
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateTextAndHistory(e.target.value);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      isLocalUpdateRef.current = true;
      setHistoryIndex(prevIndex);
      setText(history[prevIndex]);
      saveNote(videoId, history[prevIndex]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      isLocalUpdateRef.current = true;
      setHistoryIndex(nextIndex);
      setText(history[nextIndex]);
      saveNote(videoId, history[nextIndex]);
    }
  };

  // Helper formatting injectors
  const injectFormat = (prefix: string, suffix: string = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentVal = textarea.value;

    const selectionText = currentVal.substring(start, end);
    const replacement = prefix + selectionText + suffix;

    const newVal = currentVal.substring(0, start) + replacement + currentVal.substring(end);
    
    updateTextAndHistory(newVal);
    saveNote(videoId, newVal);

    // Refocus and place selection cursor
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + selectionText.length);
    }, 50);
  };

  const exportAsMarkdown = () => {
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lecture_notes_${videoId}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/50 overflow-hidden">
      {/* Tool Header */}
      <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex flex-wrap items-center justify-between gap-2 select-none">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#FF6B00]" />
          <span className="font-sans font-bold text-xs text-gray-900 dark:text-white">
            Interactive Notes
          </span>
        </div>
        <div className="flex items-center gap-1">
          {/* Format buttons */}
          <button
            onClick={() => injectFormat("**", "**")}
            className="p-1 rounded text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"
            title="Bold (Ctrl+B)"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            onClick={() => injectFormat("*", "*")}
            className="p-1 rounded text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"
            title="Italic"
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            onClick={() => injectFormat("- ")}
            className="p-1 rounded text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"
            title="Bulleted list"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            onClick={() => injectFormat("- [ ] ")}
            className="p-1 rounded text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"
            title="Checklist task"
          >
            <CheckSquare className="h-4 w-4" />
          </button>
          <button
            onClick={() => injectFormat("`", "`")}
            className="p-1 rounded text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"
            title="Code block"
          >
            <Code className="h-4 w-4" />
          </button>

          <span className="w-px h-4 bg-gray-200 dark:bg-gray-700 mx-1" />

          {/* Undo/Redo */}
          <button
            onClick={handleUndo}
            disabled={historyIndex === 0}
            className={`p-1 rounded ${
              historyIndex === 0
                ? "text-gray-300 dark:text-gray-600"
                : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"
            }`}
            title="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            className={`p-1 rounded ${
              historyIndex >= history.length - 1
                ? "text-gray-300 dark:text-gray-600"
                : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"
            }`}
            title="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </button>

          <span className="w-px h-4 bg-gray-200 dark:bg-gray-700 mx-1" />

          {/* Actions */}
          <button
            onClick={exportAsMarkdown}
            className="p-1 rounded text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-[#FF6B00]"
            title="Export Notes as Markdown"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              if (confirm("Are you sure you want to clear these notes? This cannot be undone.")) {
                setText("");
                saveNote(videoId, "");
              }
            }}
            className="p-1 rounded text-gray-500 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-500"
            title="Clear notes"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Editorial Content Textarea */}
      <div className="flex-1 relative p-1.5 bg-white dark:bg-gray-800">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          placeholder="Write your study notes here... supports Markdown tags (**Bold**, *Italic*, etc.), checklists, lists. Saved automatically."
          className="w-full h-full p-3 font-sans text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none resize-none bg-transparent min-h-[250px]"
          id="notes-textarea-input"
        />
      </div>

      {/* Footer Indicator */}
      <div className="px-5 py-2 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center text-[10px] text-gray-400 dark:text-gray-500 select-none font-mono">
        <div className="flex items-center gap-1">
          <Save className="h-3 w-3 text-green-500" />
          <span>Autosaved</span>
        </div>
        <div>{text.length} characters</div>
      </div>
    </div>
  );
};
