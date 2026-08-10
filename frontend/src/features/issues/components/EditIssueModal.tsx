import React from "react";
import type {
  Project,
  Epic,
  UserStory,
  WorkItem,
  WorkflowState,
  Member,
} from "../../../types";
import { EditIssueMainColumn, EditIssueSidebar } from "./modal";
import { TimeLogModal } from "./TimeLogModal";

interface EditIssueModalProps {
  isOpen: boolean;
  activeIssue: any;
  setActiveIssue: (val: any) => void;
  onClose: () => void;
  updatingIssue: boolean;
  detailError: string | null;
  selectedProject: Project;
  epics: Epic[];
  stories: UserStory[];
  tasks: WorkItem[];
  states: WorkflowState[];
  members: Member[];
  handleUpdateIssue: (e: React.FormEvent) => void;
  handleDeleteIssue: (issue?: any, options?: { skipConfirm?: boolean }) => void;
  onOpenCreateSubtask: (taskId: string) => void;
  onToggleSubtaskStatus: (
    subtask: any,
    checked: boolean,
    parentTaskId: string
  ) => Promise<void>;
  onEditSubtask: (subtask: any, parentTaskId: string) => void;
  onDeleteSubtask: (subtask: any, parentTaskId: string) => Promise<void>;
  authorizedFetch?: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  showToast?: (
    message: string,
    options?: { title?: string; variant?: "error" | "success" | "info" }
  ) => void;
  refreshIssues?: () => void;
}

const issueTypeAccent: Record<string, string> = {
  epic: "#7c3aed",
  story: "#0f766e",
  task: "#2563eb",
  subtask: "#475569",
  bug: "#dc2626",
};

const issueTypeLabel: Record<string, string> = {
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

const getIssueKey = (issue: any) =>
  issue?.key ||
  issue?.epicKey ||
  issue?.storyKey ||
  issue?.taskKey ||
  issue?.subtaskKey;

export const EditIssueModal: React.FC<EditIssueModalProps> = ({
  isOpen,
  activeIssue,
  setActiveIssue,
  onClose,
  updatingIssue,
  detailError,
  selectedProject,
  epics,
  stories,
  tasks,
  states,
  members,
  handleUpdateIssue,
  handleDeleteIssue,
  onOpenCreateSubtask,
  onToggleSubtaskStatus,
  onEditSubtask,
  onDeleteSubtask,
  authorizedFetch,
  showToast,
  refreshIssues,
}) => {
  const editorRef = React.useRef<HTMLDivElement>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  const [showTimeLogModal, setShowTimeLogModal] = React.useState(false);

  React.useEffect(() => {
    if (!isOpen || !activeIssue || !editorRef.current) return;
    if (editorRef.current.innerHTML !== (activeIssue.description || "")) {
      editorRef.current.innerHTML = activeIssue.description || "";
    }
  }, [activeIssue, isOpen]);

  React.useEffect(() => {
    if (!isOpen) {
      setShowDeleteConfirm(false);
    }
  }, [isOpen]);

  if (!isOpen || !activeIssue) return null;

  const selectedStatus = states.find((state) => state.id === activeIssue.statusId);
  const statusAccent =
    selectedStatus?.color ||
    statusFallbackAccent[selectedStatus?.category || "TODO"] ||
    "#64748b";
  const priorityColor = priorityAccent[activeIssue.priority] || priorityAccent.normal;
  const typeColor = issueTypeAccent[activeIssue.type] || "#475569";
  const progressColor =
    (activeIssue.progress ?? 0) >= 80
      ? "#15803d"
      : (activeIssue.progress ?? 0) >= 50
      ? "#2563eb"
      : (activeIssue.progress ?? 0) >= 30
      ? "#b45309"
      : "#b91c1c";

  const fieldClass =
    "w-full h-8.5 px-2.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all font-medium";
  const labelClass =
    "block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1";
  const toolbarButtonClass =
    "h-7 min-w-7 px-2 border-r border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-primary transition-colors text-xs font-semibold cursor-pointer last:border-r-0";

  const updateDescriptionFromEditor = () => {
    setActiveIssue({
      ...activeIssue,
      description: editorRef.current?.innerHTML || "",
    });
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

  const handleConfirmDelete = () => {
    setShowDeleteConfirm(false);
    handleDeleteIssue(activeIssue, { skipConfirm: true });
  };

  return (
    <>
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/30 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-outline-variant bg-white shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-outline-variant">
              <h3 className="text-base font-semibold text-on-surface">Xác nhận xóa issue</h3>
              <p className="mt-1 text-sm text-on-surface-variant">
                Bạn sắp xóa <strong>{getIssueKey(activeIssue)}</strong>. Hành động này không thể hoàn
                tác.
              </p>
            </div>
            <div className="px-5 py-4 text-sm text-on-surface-variant">
              Toàn bộ dữ liệu liên quan đến issue này sẽ bị xóa khỏi dự án.
            </div>
            <div className="px-5 py-3 border-t border-outline-variant bg-white flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-low transition-colors cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={updatingIssue}
                className="px-4 py-2 rounded-lg bg-error text-white hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer flex items-center gap-2"
              >
                {updatingIssue && (
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                )}
                Xóa issue
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed inset-0 bg-slate-950/30 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white border border-outline-variant rounded-2xl shadow-2xl w-full max-w-[1040px] my-5 overflow-hidden">
          <div
            className="h-1"
            style={{ background: `linear-gradient(90deg, ${typeColor}, ${progressColor})` }}
          />

          <div className="px-5 py-3 border-b border-outline-variant flex items-center justify-between bg-white">
            <div className="flex items-center gap-3 min-w-0">
              <span className="material-symbols-outlined text-primary text-[20px]">
                edit_square
              </span>
              <div className="min-w-0">
                <h3 className="text-lg font-bold text-on-surface">
                  {getIssueKey(activeIssue)} · {issueTypeLabel[activeIssue.type] || activeIssue.type}
                </h3>
                <p className="text-xs text-on-surface-variant truncate">
                  Chỉnh sửa {issueTypeLabel[activeIssue.type] || activeIssue.type} theo cùng biểu mẫu
                  với form tạo
                </p>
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

          <form onSubmit={handleUpdateIssue}>
            <div className="max-h-[calc(100vh-190px)] overflow-y-auto bg-surface-container-lowest">
              {detailError && (
                <div className="mx-5 mt-4 rounded-lg border border-error-container bg-error-container/20 text-error px-3 py-2.5 text-sm flex items-center justify-between gap-3">
                  <span>{detailError}</span>
                  <button
                    type="button"
                    onClick={() => setActiveIssue({ ...activeIssue })}
                    className="font-bold text-lg cursor-pointer"
                  >
                    &times;
                  </button>
                </div>
              )}

              <div className="px-5 pt-5 pb-4 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-5">
                <EditIssueMainColumn
                  activeIssue={activeIssue}
                  setActiveIssue={setActiveIssue}
                  states={states}
                  onOpenCreateSubtask={onOpenCreateSubtask}
                  onToggleSubtaskStatus={onToggleSubtaskStatus}
                  onEditSubtask={onEditSubtask}
                  onDeleteSubtask={onDeleteSubtask}
                  toolbarButtonClass={toolbarButtonClass}
                  editorRef={editorRef}
                  updateDescriptionFromEditor={updateDescriptionFromEditor}
                  runEditorCommand={runEditorCommand}
                  addLink={addLink}
                  projectId={selectedProject.id}
                  authorizedFetch={authorizedFetch}
                  showToast={showToast}
                />

                <EditIssueSidebar
                  activeIssue={activeIssue}
                  setActiveIssue={setActiveIssue}
                  states={states}
                  members={members}
                  epics={epics}
                  stories={stories}
                  tasks={tasks}
                  statusAccent={statusAccent}
                  priorityColor={priorityColor}
                  progressColor={progressColor}
                  progressOptions={progressOptions}
                  fieldClass={fieldClass}
                  labelClass={labelClass}
                />
              </div>
            </div>

            <div className="px-5 py-3 border-t border-outline-variant bg-white flex items-center justify-between gap-3">
              {selectedProject.role !== "viewer" ? (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-4 py-2 rounded-lg border border-error text-error hover:bg-error-container/10 transition-colors cursor-pointer flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                  Xóa issue
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-low transition-colors cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={updatingIssue}
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container transition-colors disabled:opacity-60 cursor-pointer flex items-center gap-2"
                >
                  {updatingIssue && (
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  )}
                  Lưu thay đổi
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {authorizedFetch && showToast && (
        <TimeLogModal
          isOpen={showTimeLogModal}
          onClose={() => setShowTimeLogModal(false)}
          projectId={selectedProject.id}
          issueId={activeIssue.id}
          issueType={activeIssue.type === "bug" ? "bug" : "task"}
          issueTitle={activeIssue.title}
          issueKey={getIssueKey(activeIssue) || ""}
          authorizedFetch={authorizedFetch}
          showToast={showToast}
          onTimeLogged={() => {
            if (refreshIssues) refreshIssues();
          }}
        />
      )}
    </>
  );
};
