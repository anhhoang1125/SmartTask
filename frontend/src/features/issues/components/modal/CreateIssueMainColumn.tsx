import React from "react";
import { IssueModalSection } from "./IssueModalSection";

interface CreateIssueMainColumnProps {
  isIssueTypeLocked: boolean;
  normalizedAllowedIssueTypes: Array<"epic" | "story" | "task" | "subtask" | "bug">;
  createIssueType: "epic" | "story" | "task" | "subtask" | "bug";
  issueTypeLabel: Record<string, string>;
  typeColor: string;
  createIssueTitle: string;
  setCreateIssueTitle: (val: string) => void;
  handleIssueTypeChange: (val: "epic" | "story" | "task" | "subtask" | "bug") => void;
  fieldClass: string;
  labelClass: string;
  toolbarButtonClass: string;
  editorRef: React.RefObject<HTMLDivElement | null>;
  updateDescriptionFromEditor: () => void;
  runEditorCommand: (command: string, value?: string) => void;
  addLink: () => void;
}

export const CreateIssueMainColumn: React.FC<CreateIssueMainColumnProps> = ({
  isIssueTypeLocked,
  normalizedAllowedIssueTypes,
  createIssueType,
  issueTypeLabel,
  typeColor,
  createIssueTitle,
  setCreateIssueTitle,
  handleIssueTypeChange,
  fieldClass,
  labelClass,
  toolbarButtonClass,
  editorRef,
  updateDescriptionFromEditor,
  runEditorCommand,
  addLink,
}) => (
  <div className="flex flex-col gap-5 min-w-0">
    <IssueModalSection title="Thông tin chính">
      <div className="grid grid-cols-1 md:grid-cols-[180px_minmax(0,1fr)] gap-4">
        <div>
          <label className={labelClass}>Loại issue</label>
          {isIssueTypeLocked ? (
            <div
              className={`${fieldClass} flex items-center font-semibold`}
              style={{ borderColor: typeColor, color: typeColor }}
            >
              {issueTypeLabel[createIssueType]}
            </div>
          ) : (
            <select
              value={createIssueType}
              onChange={(e) =>
                handleIssueTypeChange(
                  e.target.value as "epic" | "story" | "task" | "subtask" | "bug"
                )
              }
              className={`${fieldClass} font-semibold`}
              style={{ borderColor: typeColor, color: typeColor }}
            >
              {normalizedAllowedIssueTypes.map((allowedIssueType) => (
                <option key={allowedIssueType} value={allowedIssueType}>
                  {issueTypeLabel[allowedIssueType]}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label className={labelClass}>Tiêu đề</label>
          <input
            type="text"
            required
            value={createIssueTitle}
            onChange={(e) => setCreateIssueTitle(e.target.value)}
            placeholder={`Nhập tiêu đề cho ${issueTypeLabel[createIssueType]}`}
            className={`${fieldClass} font-semibold`}
          />
        </div>
      </div>
    </IssueModalSection>

    <IssueModalSection title="Mô tả">
      <div className="border border-outline-variant rounded-xl bg-white overflow-hidden shadow-sm">
        <div className="flex flex-wrap items-center border-b border-outline-variant bg-surface-container-lowest">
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
            <span className="material-symbols-outlined text-[18px] leading-none">
              format_list_bulleted
            </span>
          </button>
          <button
            type="button"
            title="Link"
            onClick={addLink}
            className={toolbarButtonClass}
          >
            <span className="material-symbols-outlined text-[18px] leading-none">link</span>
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
          className="min-h-[320px] px-4 py-3 text-sm text-on-surface focus:outline-none [&:empty:before]:content-[attr(data-placeholder)] [&:empty:before]:text-outline [&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:text-primary [&_a]:underline"
          suppressContentEditableWarning
        />
      </div>
    </IssueModalSection>
  </div>
);
