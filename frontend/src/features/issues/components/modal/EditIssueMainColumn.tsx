import React from "react";
import type { WorkflowState } from "../../../../types";
import { EditIssueSubtaskList } from "./EditIssueSubtaskList";
import { CommentSection } from "../CommentSection";

interface EditIssueMainColumnProps {
  activeIssue: any;
  setActiveIssue: (val: any) => void;
  states: WorkflowState[];
  onOpenCreateSubtask: (taskId: string) => void;
  onToggleSubtaskStatus: (
    subtask: any,
    checked: boolean,
    parentTaskId: string
  ) => Promise<void>;
  onEditSubtask: (subtask: any, parentTaskId: string) => void;
  onDeleteSubtask: (subtask: any, parentTaskId: string) => Promise<void>;
  toolbarButtonClass: string;
  editorRef: React.RefObject<HTMLDivElement | null>;
  updateDescriptionFromEditor: () => void;
  runEditorCommand: (command: string, value?: string) => void;
  addLink: () => void;
  projectId?: string;
  authorizedFetch?: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  showToast?: (
    message: string,
    options?: { title?: string; variant?: "error" | "success" | "info" }
  ) => void;
}

export const EditIssueMainColumn: React.FC<EditIssueMainColumnProps> = ({
  activeIssue,
  setActiveIssue,
  states,
  onOpenCreateSubtask,
  onToggleSubtaskStatus,
  onEditSubtask,
  onDeleteSubtask,
  toolbarButtonClass,
  editorRef,
  updateDescriptionFromEditor,
  runEditorCommand,
  addLink,
  projectId,
  authorizedFetch,
  showToast,
}) => (
  <div className="flex flex-col gap-6 min-w-0">
    {/* Title Input */}
    <div>
      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
        Tiêu đề issue
      </label>
      <input
        type="text"
        required
        value={activeIssue.title || ""}
        onChange={(e) => setActiveIssue({ ...activeIssue, title: e.target.value })}
        placeholder="Nhập tiêu đề issue..."
        className="w-full text-lg font-bold text-slate-800 bg-slate-50 border border-slate-200 focus:border-primary focus:bg-white rounded-lg px-3 py-2 outline-none transition-all"
      />
    </div>

    {/* Description Section */}
    <div>
      <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
        Mô tả chi tiết
      </h4>
      <div className="border border-slate-200 rounded-lg bg-white overflow-hidden focus-within:border-primary transition-all">
        <div className="flex flex-wrap items-center border-b border-slate-200 bg-slate-50/70 px-1 py-0.5">
          <button
            type="button"
            title="Bold"
            onClick={() => runEditorCommand("bold")}
            className={toolbarButtonClass}
          >
            B
          </button>
          <button
            type="button"
            title="Italic"
            onClick={() => runEditorCommand("italic")}
            className={`${toolbarButtonClass} italic`}
          >
            I
          </button>
          <button
            type="button"
            title="Underline"
            onClick={() => runEditorCommand("underline")}
            className={`${toolbarButtonClass} underline`}
          >
            U
          </button>
          <button
            type="button"
            title="Heading 1"
            onClick={() => runEditorCommand("formatBlock", "h1")}
            className={toolbarButtonClass}
          >
            H1
          </button>
          <button
            type="button"
            title="Heading 2"
            onClick={() => runEditorCommand("formatBlock", "h2")}
            className={toolbarButtonClass}
          >
            H2
          </button>
          <button
            type="button"
            title="Bullet list"
            onClick={() => runEditorCommand("insertUnorderedList")}
            className={toolbarButtonClass}
          >
            <span className="material-symbols-outlined text-[17px] leading-none">
              format_list_bulleted
            </span>
          </button>
          <button
            type="button"
            title="Link"
            onClick={addLink}
            className={toolbarButtonClass}
          >
            <span className="material-symbols-outlined text-[17px] leading-none">link</span>
          </button>
          <button
            type="button"
            title="Paragraph"
            onClick={() => runEditorCommand("formatBlock", "p")}
            className={toolbarButtonClass}
          >
            P
          </button>
        </div>
        <div
          ref={editorRef}
          contentEditable
          onInput={updateDescriptionFromEditor}
          data-placeholder="Mô tả yêu cầu, mục tiêu, phạm vi và ghi chú quan trọng..."
          className="min-h-[160px] px-3 py-2.5 text-xs text-slate-800 focus:outline-none [&:empty:before]:content-[attr(data-placeholder)] [&:empty:before]:text-slate-400 [&_h1]:text-xl [&_h1]:font-semibold [&_h1]:mb-1 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:mb-1 [&_ul]:list-disc [&_ul]:pl-4 [&_a]:text-primary [&_a]:underline"
          suppressContentEditableWarning
        />
      </div>
    </div>

    {/* Subtask Section */}
    {activeIssue.type === "task" && (
      <div>
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
          Danh sách Subtask
        </h4>
        <EditIssueSubtaskList
          subtasks={activeIssue.subtasks || []}
          states={states}
          parentTaskId={activeIssue.id}
          onOpenCreateSubtask={onOpenCreateSubtask}
          onToggleSubtaskStatus={onToggleSubtaskStatus}
          onEditSubtask={onEditSubtask}
          onDeleteSubtask={onDeleteSubtask}
        />
      </div>
    )}

    {/* Comment Section */}
    {activeIssue.id && (
      <CommentSection
        entityType={activeIssue.type || "task"}
        entityId={activeIssue.id}
        projectId={projectId || activeIssue.projectId}
        authorizedFetch={authorizedFetch}
        showToast={showToast}
      />
    )}
  </div>
);
