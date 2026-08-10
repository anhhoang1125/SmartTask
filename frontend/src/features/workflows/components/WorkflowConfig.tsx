import React, { useEffect, useMemo, useState } from "react";
import { NotificationToast } from "../../issues";
import type { Project, WorkflowState } from "../../../types";

interface WorkflowConfigProps {
  selectedProject: Project;
  states: WorkflowState[];
  loadingStates: boolean;
  newStateName: string;
  setNewStateName: (val: string) => void;
  newStateCategory: string;
  setNewStateCategory: (val: string) => void;
  newStateColor: string;
  setNewStateColor: (val: string) => void;
  creatingState: boolean;
  handleCreateState: (e: React.FormEvent) => void;
  editingStateId: string | null;
  setEditingStateId: (val: string | null) => void;
  editingStateName: string;
  setEditingStateName: (val: string) => void;
  editingStateColor: string;
  setEditingStateColor: (val: string) => void;
  editingStateCategory: string;
  setEditingStateCategory: (val: string) => void;
  savingState: boolean;
  handleUpdateState: (stateId: string) => void;
  handleMoveState: (stateId: string, targetPosition: number) => void;
  requestDeleteState: (stateId: string) => void;
  pendingDeleteState: WorkflowState | null;
  cancelDeleteState: () => void;
  confirmDeleteState: () => void;
  workflowToast: {
    title: string;
    message: string;
    variant?: "error" | "success" | "info";
  } | null;
  dismissWorkflowToast: () => void;
}

const COLOR_PRESETS = [
  { color: "#2563EB", label: "Blue" },
  { color: "#F59E0B", label: "Amber" },
  { color: "#7C3AED", label: "Purple" },
  { color: "#DC2626", label: "Red" },
  { color: "#16A34A", label: "Green" },
  { color: "#0891B2", label: "Cyan" },
  { color: "#D97706", label: "Orange" },
  { color: "#64748B", label: "Slate" },
  { color: "#EC4899", label: "Pink" },
  { color: "#1E293B", label: "Dark" },
];

const CATEGORY_OPTIONS = [
  { value: "TODO", label: "Chưa bắt đầu" },
  { value: "IN_PROGRESS", label: "Đang thực hiện" },
  { value: "DONE", label: "Hoàn tất" },
];

const getCategoryLabel = (category: string) =>
  CATEGORY_OPTIONS.find((item) => item.value === category)?.label || category;

const getCategoryBadgeClass = (category: string) => {
  if (category === "DONE") return "bg-green-50 text-green-700";
  if (category === "TODO") return "bg-slate-50 text-slate-600";
  return "bg-blue-50 text-blue-700";
};

export const WorkflowConfig: React.FC<WorkflowConfigProps> = ({
  selectedProject,
  states,
  loadingStates,
  newStateName,
  setNewStateName,
  newStateCategory,
  setNewStateCategory,
  newStateColor,
  setNewStateColor,
  creatingState,
  handleCreateState,
  editingStateId,
  setEditingStateId,
  editingStateName,
  setEditingStateName,
  editingStateColor,
  setEditingStateColor,
  editingStateCategory,
  setEditingStateCategory,
  savingState,
  handleUpdateState,
  handleMoveState,
  requestDeleteState,
  pendingDeleteState,
  cancelDeleteState,
  confirmDeleteState,
  workflowToast,
  dismissWorkflowToast,
}) => {
  const canEdit =
    selectedProject.role === "owner" || selectedProject.role === "admin";
  const [draggedStateId, setDraggedStateId] = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);

  const sortedStates = useMemo(
    () => [...states].sort((a, b) => a.position - b.position),
    [states]
  );

  useEffect(() => {
    if (!workflowToast) return;
    const timer = window.setTimeout(() => dismissWorkflowToast(), 3200);
    return () => window.clearTimeout(timer);
  }, [workflowToast, dismissWorkflowToast]);

  const startEditing = (state: WorkflowState) => {
    setEditingStateId(state.id);
    setEditingStateName(state.name);
    setEditingStateColor(state.color || "#737686");
    setEditingStateCategory(state.category || "IN_PROGRESS");
  };

  const resetDragState = () => {
    setDraggedStateId(null);
    setDropTargetId(null);
  };

  const handleDropOnState = (targetState: WorkflowState) => {
    if (!draggedStateId || draggedStateId === targetState.id) {
      resetDragState();
      return;
    }

    handleMoveState(draggedStateId, targetState.position);
    resetDragState();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 min-h-full bg-background">
      {workflowToast && (
        <NotificationToast
          title={workflowToast.title}
          message={workflowToast.message}
          variant={workflowToast.variant}
          onClose={dismissWorkflowToast}
        />
      )}

      {pendingDeleteState && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/30 backdrop-blur-sm p-4">
          <div className="w-full max-w-md border border-outline-variant bg-white shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-outline-variant">
              <h3 className="text-base font-semibold text-on-surface">Xóa trạng thái</h3>
              <p className="mt-1 text-sm text-on-surface-variant">
                Trạng thái <strong>{pendingDeleteState.name}</strong> sẽ bị xóa khỏi workflow.
              </p>
            </div>
            <div className="px-5 py-4 text-sm text-on-surface-variant">
              Các issue đang dùng trạng thái này có thể bị ảnh hưởng. Hành động này không thể hoàn
              tác.
            </div>
            <div className="px-5 py-3 border-t border-outline-variant flex justify-end gap-3 bg-white">
              <button
                type="button"
                onClick={cancelDeleteState}
                className="px-4 py-2 border border-outline-variant text-on-surface-variant hover:bg-surface-container-low transition-colors cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={confirmDeleteState}
                disabled={savingState}
                className="px-4 py-2 bg-error text-white hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer flex items-center gap-2"
              >
                {savingState && (
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                )}
                Xóa trạng thái
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="lg:col-span-2 border-r border-outline-variant min-h-full bg-surface-container-lowest">
        <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-lowest flex justify-between items-center">
          <div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              Workflow States
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
              {states.length} trạng thái
            </p>
          </div>
          {canEdit && (
            <div className="text-xs text-on-surface-variant">
              Kéo thả để đổi vị trí trạng thái
            </div>
          )}
        </div>

        {loadingStates ? (
          <div className="flex justify-center py-10">
            <span className="w-8 h-8 border-3 border-outline-variant border-t-primary rounded-full animate-spin" />
          </div>
        ) : sortedStates.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-[40px] text-on-surface-variant">
              schema
            </span>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Chưa có trạng thái nào. Dùng form bên phải để tạo mới.
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-0">
            {sortedStates.map((state) => {
              const isEditing = editingStateId === state.id;
              const isDropTarget = dropTargetId === state.id && draggedStateId !== state.id;

              return (
                <div
                  key={state.id}
                  draggable={canEdit && !isEditing}
                  onDragStart={() => setDraggedStateId(state.id)}
                  onDragEnd={resetDragState}
                  onDragOver={(e) => {
                    if (!canEdit || isEditing) return;
                    e.preventDefault();
                    setDropTargetId(state.id);
                  }}
                  onDragLeave={() => {
                    if (dropTargetId === state.id) setDropTargetId(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropOnState(state);
                  }}
                  className={`border-b border-x transition-all ${
                    isDropTarget
                      ? "border-primary shadow-[inset_0_0_0_1px_rgba(37,99,235,0.3)]"
                      : "border-outline-variant"
                  } ${canEdit && !isEditing ? "cursor-grab active:cursor-grabbing" : ""} ${
                    state === sortedStates[0] ? "border-t" : ""
                  }`}
                >
                  {!isEditing ? (
                    <div className="flex items-center justify-between px-4 py-3 gap-3 bg-white">
                      <div className="flex items-center gap-3 min-w-0">
                        {canEdit && (
                          <span className="material-symbols-outlined text-[18px] text-on-surface-variant shrink-0">
                            drag_indicator
                          </span>
                        )}
                        <div
                          className="w-4 h-4 rounded-full shadow-sm border border-white/30 shrink-0"
                          style={{ backgroundColor: state.color || "#737686" }}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-on-surface font-body-md text-body-md">
                              {state.name}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getCategoryBadgeClass(
                                state.category
                              )}`}
                            >
                              {getCategoryLabel(state.category)}
                            </span>
                            {state.isInitial && (
                              <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-bold">
                                Mặc định
                              </span>
                            )}
                            {state.isTerminal && (
                              <span className="text-[10px] bg-green-50 text-green-700 border border-green-200 px-1.5 py-0.5 rounded font-bold">
                                Kết thúc
                              </span>
                            )}
                          </div>
                          <div className="mt-1 text-[11px] text-on-surface-variant">
                            Vị trí {state.position}
                          </div>
                        </div>
                      </div>

                      {canEdit && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditing(state)}
                            className="flex items-center gap-1 px-3 py-1.5 border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary transition-colors text-xs font-bold cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[14px]">edit</span>
                            Sửa
                          </button>
                          {!state.isInitial && !state.isTerminal && (
                            <button
                              type="button"
                              onClick={() => requestDeleteState(state.id)}
                              className="p-1.5 border border-outline-variant text-outline hover:border-error hover:text-error transition-colors cursor-pointer"
                              title="Xóa trạng thái"
                            >
                              <span className="material-symbols-outlined text-[14px]">
                                delete
                              </span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 bg-primary/3 border-t-2 border-primary flex flex-col gap-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-on-surface mb-1">
                            Tên trạng thái
                          </label>
                          <input
                            type="text"
                            value={editingStateName}
                            onChange={(e) => setEditingStateName(e.target.value)}
                            className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant text-sm focus:outline-none focus:border-primary transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-on-surface mb-1">
                            Category
                          </label>
                          <select
                            value={editingStateCategory}
                            onChange={(e) => setEditingStateCategory(e.target.value)}
                            className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant text-sm focus:outline-none focus:border-primary transition-all"
                          >
                            {CATEGORY_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-on-surface mb-2">
                          Màu sắc
                        </label>
                        <div className="flex flex-wrap gap-2 items-center">
                          {COLOR_PRESETS.map((preset) => (
                            <button
                              key={preset.color}
                              type="button"
                              onClick={() => setEditingStateColor(preset.color)}
                              title={preset.label}
                              className={`w-8 h-8 rounded-full border-2 transition-all cursor-pointer hover:scale-110 ${
                                editingStateColor === preset.color
                                  ? "border-on-surface scale-110 shadow-md"
                                  : "border-transparent"
                              }`}
                              style={{ backgroundColor: preset.color }}
                            />
                          ))}
                          <div className="flex items-center gap-1.5 ml-1">
                            <input
                              type="color"
                              value={editingStateColor}
                              onChange={(e) => setEditingStateColor(e.target.value)}
                              className="w-8 h-8 border border-outline-variant cursor-pointer p-0 bg-transparent"
                            />
                            <span className="text-xs font-mono text-on-surface-variant">
                              {editingStateColor}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingStateId(null)}
                          className="px-3 py-1.5 border border-outline-variant text-xs text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateState(state.id)}
                          disabled={savingState}
                          className="px-4 py-1.5 bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-colors disabled:opacity-60 cursor-pointer flex items-center gap-1.5"
                        >
                          {savingState && (
                            <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          )}
                          <span className="material-symbols-outlined text-[14px]">save</span>
                          Lưu
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="border-l border-outline-variant min-h-full bg-white">
        {canEdit ? (
          <div className="p-6 flex flex-col gap-4">
            <div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Thêm trạng thái mới
              </h3>
              <p className="text-xs text-on-surface-variant mt-1">
                Tạo trạng thái mới và gán category phù hợp với luồng công việc.
              </p>
            </div>

            <form onSubmit={handleCreateState} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface mb-1">
                  Tên trạng thái
                </label>
                <input
                  type="text"
                  required
                  value={newStateName}
                  onChange={(e) => setNewStateName(e.target.value)}
                  placeholder="Ví dụ: Testing"
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-secondary-container transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1">
                  Category
                </label>
                <select
                  value={newStateCategory}
                  onChange={(e) => setNewStateCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-secondary-container transition-all"
                >
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-2">
                  Màu sắc
                </label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.color}
                      type="button"
                      onClick={() => setNewStateColor(preset.color)}
                      title={preset.label}
                      className={`w-7 h-7 rounded-full border-2 transition-all cursor-pointer hover:scale-110 ${
                        newStateColor === preset.color
                          ? "border-on-surface scale-110 shadow"
                          : "border-transparent"
                      }`}
                      style={{ backgroundColor: preset.color }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="color"
                    value={newStateColor}
                    onChange={(e) => setNewStateColor(e.target.value)}
                    className="w-8 h-8 border border-outline-variant cursor-pointer p-0 bg-transparent"
                  />
                  <span className="text-xs font-mono text-on-surface-variant">
                    {newStateColor}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={creatingState}
                className="w-full bg-primary text-on-primary py-2 text-sm font-bold hover:bg-primary-container transition-all disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2 shadow-sm"
              >
                {creatingState && (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                )}
                <span className="material-symbols-outlined text-[16px]">add</span>
                Thêm trạng thái
              </button>
            </form>
          </div>
        ) : (
          <div className="p-6 text-center text-on-surface-variant text-sm">
            <span className="material-symbols-outlined text-[32px] mb-2">lock</span>
            <p>Chỉ owner và admin mới có thể chỉnh sửa workflow.</p>
          </div>
        )}
      </div>
    </div>
  );
};
