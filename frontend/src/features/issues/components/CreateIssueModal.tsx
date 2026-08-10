import React from "react";
import type { Bug, Member, Epic, UserStory, WorkItem, WorkflowState } from "../../../types";
import { CreateIssueMainColumn, CreateIssueSidebar, IssueModalFooter } from "./modal";

type IssueType = "epic" | "story" | "task" | "subtask" | "bug";

interface CreateIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  allowedIssueTypes: IssueType[];
  createIssueType: IssueType;
  setCreateIssueType: (val: IssueType) => void;
  createIssueTitle: string;
  setCreateIssueTitle: (val: string) => void;
  createIssueDesc: string;
  setCreateIssueDesc: (val: string) => void;
  createIssuePriority: string;
  setCreateIssuePriority: (val: string) => void;
  createIssueStatusId: string;
  setCreateIssueStatusId: (val: string) => void;
  createIssueProgress: number;
  setCreateIssueProgress: (val: number) => void;
  createIssueAssigneeId: string;
  setCreateIssueAssigneeId: (val: string) => void;
  createIssueEpicId: string;
  setCreateIssueEpicId: (val: string) => void;
  createIssueStoryId: string;
  setCreateIssueStoryId: (val: string) => void;
  createIssueTaskId: string;
  setCreateIssueTaskId: (val: string) => void;
  createIssueLockedParent: "epic" | "story" | "task" | null;
  createIssueSeverity: Bug["severity"];
  setCreateIssueSeverity: (val: Bug["severity"]) => void;
  createIssueLinkedTaskId: string;
  setCreateIssueLinkedTaskId: (val: string) => void;
  createIssueEstHours: number;
  setCreateIssueEstHours: (val: number) => void;
  createIssueActualHours: number;
  setCreateIssueActualHours: (val: number) => void;
  createIssueStoryPoints: number;
  setCreateIssueStoryPoints: (val: number) => void;
  createIssueStartDate: string;
  setCreateIssueStartDate: (val: string) => void;
  createIssueDueDate: string;
  setCreateIssueDueDate: (val: string) => void;
  createIssueActualDate: string;
  setCreateIssueActualDate: (val: string) => void;
  createIssueLabels: string;
  setCreateIssueLabels: (val: string) => void;
  creatingIssue: boolean;
  createIssueError: string | null;
  setCreateIssueError: (val: string | null) => void;
  members: Member[];
  epics: Epic[];
  stories: UserStory[];
  tasks: WorkItem[];
  states: WorkflowState[];
  onSubmit: (e: React.FormEvent) => void;
}

const issueTypeAccent: Record<IssueType, string> = {
  epic: "#7c3aed",
  story: "#0f766e",
  task: "#2563eb",
  subtask: "#475569",
  bug: "#dc2626",
};

const issueTypeLabel: Record<IssueType, string> = {
  epic: "Epic",
  story: "User Story",
  task: "Task",
  subtask: "Subtask",
  bug: "Bug",
};

const priorityAccent: Record<string, string> = {
  low: "#15803d",
  normal: "#2563eb",
  medium: "#2563eb",
  high: "#b91c1c",
  critical: "#7f1d1d",
};

const statusFallbackAccent: Record<string, string> = {
  TODO: "#64748b",
  IN_PROGRESS: "#2563eb",
  DONE: "#16a34a",
};

const progressOptions = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

export const CreateIssueModal: React.FC<CreateIssueModalProps> = ({
  isOpen,
  onClose,
  allowedIssueTypes,
  createIssueType,
  setCreateIssueType,
  createIssueTitle,
  setCreateIssueTitle,
  createIssueDesc,
  setCreateIssueDesc,
  createIssuePriority,
  setCreateIssuePriority,
  createIssueStatusId,
  setCreateIssueStatusId,
  createIssueProgress,
  setCreateIssueProgress,
  createIssueAssigneeId,
  setCreateIssueAssigneeId,
  createIssueEpicId,
  setCreateIssueEpicId,
  createIssueStoryId,
  setCreateIssueStoryId,
  createIssueTaskId,
  setCreateIssueTaskId,
  createIssueLockedParent,
  createIssueSeverity,
  setCreateIssueSeverity,
  createIssueLinkedTaskId,
  setCreateIssueLinkedTaskId,
  createIssueEstHours,
  setCreateIssueEstHours,
  createIssueActualHours,
  setCreateIssueActualHours,
  createIssueStoryPoints,
  setCreateIssueStoryPoints,
  createIssueStartDate,
  setCreateIssueStartDate,
  createIssueDueDate,
  setCreateIssueDueDate,
  createIssueActualDate,
  setCreateIssueActualDate,
  createIssueLabels,
  setCreateIssueLabels,
  creatingIssue,
  createIssueError,
  setCreateIssueError,
  members,
  epics,
  stories,
  tasks,
  states,
  onSubmit,
}) => {
  const editorRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== createIssueDesc) {
      editorRef.current.innerHTML = createIssueDesc;
    }
  }, [createIssueDesc, isOpen]);

  if (!isOpen) return null;

  const normalizedAllowedIssueTypes: IssueType[] =
    allowedIssueTypes.length > 0
      ? allowedIssueTypes
      : (["epic", "story", "task", "bug", "subtask"] as IssueType[]);
  const isIssueTypeLocked = normalizedAllowedIssueTypes.length === 1;

  const selectedStatus = states.find((state) => state.id === createIssueStatusId);
  const statusAccent =
    selectedStatus?.color ||
    statusFallbackAccent[selectedStatus?.category || "TODO"] ||
    "#64748b";
  const priorityColor = priorityAccent[createIssuePriority] || priorityAccent.normal;
  const typeColor = issueTypeAccent[createIssueType];
  const progressColor =
    createIssueProgress >= 80
      ? "#15803d"
      : createIssueProgress >= 50
      ? "#2563eb"
      : createIssueProgress >= 30
      ? "#b45309"
      : "#b91c1c";
  const modalTitle = `Tạo ${issueTypeLabel[createIssueType]}`;
  const modalSubtitle = `Form tạo ${issueTypeLabel[
    createIssueType
  ].toLowerCase()} được đồng bộ với các issue khác`;
  const submitLabel = `Tạo ${issueTypeLabel[createIssueType]}`;

  const fieldClass =
    "w-full h-10 px-3 bg-white border border-outline-variant rounded-lg font-body-sm text-body-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-secondary-container/70 transition-all";
  const labelClass =
    "block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5";
  const toolbarButtonClass =
    "h-8 min-w-8 px-2 border-r border-outline-variant bg-white text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-colors text-sm font-semibold cursor-pointer last:border-r-0";

  const updateDescriptionFromEditor = () => {
    setCreateIssueDesc(editorRef.current?.innerHTML || "");
  };

  const runEditorCommand = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    updateDescriptionFromEditor();
  };

  const addLink = () => {
    const url = window.prompt("Nhập URL");
    if (!url) return;
    runEditorCommand("createLink", url);
  };

  const handleIssueTypeChange = (val: IssueType) => {
    setCreateIssueType(val);

    if (val === "story" && epics.length > 0 && !createIssueEpicId) {
      setCreateIssueEpicId(epics[0].id);
    } else if ((val === "task" || val === "bug") && stories.length > 0 && !createIssueStoryId) {
      setCreateIssueStoryId(stories[0].id);
    } else if (val === "subtask") {
      const firstTask = tasks.find((task) => task.type === "task");
      const selectedTask = tasks.find(
        (task) => task.type === "task" && task.id === createIssueTaskId
      );
      if (firstTask && !selectedTask) {
        setCreateIssueTaskId(firstTask.id);
      }
    }
  };

  const selectedParentTask = tasks.find(
    (task) => task.type === "task" && task.id === createIssueTaskId
  );
  const submitDisabled =
    (createIssueType === "task" && !createIssueStoryId) ||
    (createIssueType === "subtask" && !selectedParentTask);

  return (
    <div className="fixed inset-0 bg-slate-950/30 backdrop-blur-sm z-[60] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-outline-variant rounded-2xl shadow-2xl w-full max-w-[1040px] my-5 overflow-hidden">
        <div
          className="h-1"
          style={{ background: `linear-gradient(90deg, ${typeColor}, ${progressColor})` }}
        />

        <div className="px-5 py-3 border-b border-outline-variant flex items-center justify-between bg-white">
          <div className="flex items-center gap-3 min-w-0">
            {createIssueType === "subtask" ? (
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-outline-variant text-primary hover:bg-primary/5 transition-all text-xs font-bold cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                <span>Quay lại</span>
              </button>
            ) : (
              <span className="material-symbols-outlined text-primary text-[20px]">add_box</span>
            )}
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-on-surface">{modalTitle}</h3>
              <p className="text-xs text-on-surface-variant truncate">{modalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low cursor-pointer text-lg transition-colors"
            aria-label="Đóng"
          >
            &times;
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="max-h-[calc(100vh-190px)] overflow-y-auto bg-surface-container-lowest">
            {createIssueError && (
              <div className="mx-5 mt-4 rounded-lg border border-error-container bg-error-container/20 text-error px-3 py-2.5 text-sm flex items-center justify-between gap-3">
                <span>{createIssueError}</span>
                <button
                  type="button"
                  onClick={() => setCreateIssueError(null)}
                  className="font-bold text-lg cursor-pointer"
                >
                  &times;
                </button>
              </div>
            )}

            <div className="px-5 pt-5 pb-4 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-5">
              <CreateIssueMainColumn
                isIssueTypeLocked={isIssueTypeLocked}
                normalizedAllowedIssueTypes={normalizedAllowedIssueTypes}
                createIssueType={createIssueType}
                issueTypeLabel={issueTypeLabel}
                typeColor={typeColor}
                createIssueTitle={createIssueTitle}
                setCreateIssueTitle={setCreateIssueTitle}
                handleIssueTypeChange={handleIssueTypeChange}
                fieldClass={fieldClass}
                labelClass={labelClass}
                toolbarButtonClass={toolbarButtonClass}
                editorRef={editorRef}
                updateDescriptionFromEditor={updateDescriptionFromEditor}
                runEditorCommand={runEditorCommand}
                addLink={addLink}
              />

              <CreateIssueSidebar
                createIssueType={createIssueType}
                createIssueStatusId={createIssueStatusId}
                setCreateIssueStatusId={setCreateIssueStatusId}
                createIssuePriority={createIssuePriority}
                setCreateIssuePriority={setCreateIssuePriority}
                createIssueAssigneeId={createIssueAssigneeId}
                setCreateIssueAssigneeId={setCreateIssueAssigneeId}
                createIssueProgress={createIssueProgress}
                setCreateIssueProgress={setCreateIssueProgress}
                createIssueEpicId={createIssueEpicId}
                setCreateIssueEpicId={setCreateIssueEpicId}
                createIssueStoryId={createIssueStoryId}
                setCreateIssueStoryId={setCreateIssueStoryId}
                createIssueTaskId={createIssueTaskId}
                setCreateIssueTaskId={setCreateIssueTaskId}
                createIssueLockedParent={createIssueLockedParent}
                createIssueSeverity={createIssueSeverity}
                setCreateIssueSeverity={setCreateIssueSeverity}
                createIssueLinkedTaskId={createIssueLinkedTaskId}
                setCreateIssueLinkedTaskId={setCreateIssueLinkedTaskId}
                createIssueEstHours={createIssueEstHours}
                setCreateIssueEstHours={setCreateIssueEstHours}
                createIssueActualHours={createIssueActualHours}
                setCreateIssueActualHours={setCreateIssueActualHours}
                createIssueStoryPoints={createIssueStoryPoints}
                setCreateIssueStoryPoints={setCreateIssueStoryPoints}
                createIssueStartDate={createIssueStartDate}
                setCreateIssueStartDate={setCreateIssueStartDate}
                createIssueDueDate={createIssueDueDate}
                setCreateIssueDueDate={setCreateIssueDueDate}
                createIssueActualDate={createIssueActualDate}
                setCreateIssueActualDate={setCreateIssueActualDate}
                createIssueLabels={createIssueLabels}
                setCreateIssueLabels={setCreateIssueLabels}
                members={members}
                epics={epics}
                stories={stories}
                tasks={tasks}
                states={states}
                statusAccent={statusAccent}
                priorityColor={priorityColor}
                progressColor={progressColor}
                progressOptions={progressOptions}
                fieldClass={fieldClass}
                labelClass={labelClass}
              />
            </div>
          </div>

          <IssueModalFooter
            onCancel={onClose}
            submitLabel={submitLabel}
            submitting={creatingIssue}
            submitDisabled={submitDisabled}
            cancelLabel={createIssueType === "subtask" ? "Quay lại" : "Hủy bỏ"}
          />
        </form>
      </div>
    </div>
  );
};
