import React from "react";
import type { Project } from "../../../types";

interface ProjectSettingsProps {
  selectedProject: Project;
  editProjName: string;
  setEditProjName: (val: string) => void;
  editProjDesc: string;
  setEditProjDesc: (val: string) => void;
  editProjStart: string;
  setEditProjStart: (val: string) => void;
  editProjTarget: string;
  setEditProjTarget: (val: string) => void;
  editProjStatus: string;
  setEditProjStatus: (val: string) => void;
  editError: string | null;
  setEditError: (val: string | null) => void;
  editSuccess: string | null;
  setEditSuccess: (val: string | null) => void;
  updatingProject: boolean;
  handleUpdateProjectSettings: (e: React.FormEvent) => void;
  handleArchiveProject: () => void;
  handleRestoreProject: () => void;
}

const statusBadgeClass: Record<string, string> = {
  active: "bg-emerald-500/10 text-emerald-700 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-800",
  suspended: "bg-amber-500/10 text-amber-700 border-amber-300 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-800",
  archived: "bg-slate-500/10 text-slate-700 border-slate-300 dark:bg-slate-500/20 dark:text-slate-400 dark:border-slate-800",
};

const statusLabel: Record<string, string> = {
  active: "Đang hoạt động",
  suspended: "Tạm dừng",
  archived: "Đã lưu trữ",
};

export const ProjectSettings: React.FC<ProjectSettingsProps> = ({
  selectedProject,
  editProjName,
  setEditProjName,
  editProjDesc,
  setEditProjDesc,
  editProjStart,
  setEditProjStart,
  editProjTarget,
  setEditProjTarget,
  editProjStatus,
  setEditProjStatus,
  editError,
  setEditError,
  editSuccess,
  setEditSuccess,
  updatingProject,
  handleUpdateProjectSettings,
  handleArchiveProject,
  handleRestoreProject,
}) => {
  const canEdit = selectedProject.role === "owner" || selectedProject.role === "admin";
  const isArchived = selectedProject.status === "archived";

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex items-center justify-between pb-4 border-b border-outline-variant/40">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-on-surface tracking-tight">Cài đặt dự án</h2>
            <span className="px-2 py-0.5 text-xs font-mono font-semibold bg-surface-container-high text-on-surface-variant border border-outline-variant">
              {selectedProject.key}
            </span>
            <span
              className={`px-2.5 py-0.5 border text-xs font-medium ${
                statusBadgeClass[selectedProject.status] || statusBadgeClass.active
              }`}
            >
              {statusLabel[selectedProject.status] || selectedProject.status}
            </span>
          </div>
          <p className="text-xs text-on-surface-variant mt-1">
            Quản lý thông tin chung, thời gian thực hiện và trạng thái vận hành dự án.
          </p>
        </div>
      </div>

      {/* Notifications */}
      {editError && (
        <div className="p-3.5 bg-error-container/15 border border-error/30 text-error text-sm flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">error</span>
            <span>{editError}</span>
          </div>
          <button
            type="button"
            onClick={() => setEditError(null)}
            className="text-error hover:opacity-80 p-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
      )}

      {editSuccess && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-lg text-emerald-600">check_circle</span>
            <span>{editSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setEditSuccess(null)}
            className="text-emerald-800 hover:opacity-80 p-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
      )}

      {/* Archived Notice Banner */}
      {isArchived && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-amber-600 text-2xl">archive</span>
            <div>
              <h4 className="text-sm font-semibold text-on-surface">Dự án đang ở trạng thái lưu trữ</h4>
              <p className="text-xs text-on-surface-variant">
                Dữ liệu dự án được bảo toàn. Hãy bỏ lưu trữ nếu muốn tiếp tục thao tác.
              </p>
            </div>
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={handleRestoreProject}
              className="px-3.5 py-1.5 bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-semibold border border-outline-variant transition-all cursor-pointer"
            >
              Kích hoạt lại dự án
            </button>
          )}
        </div>
      )}

      {/* Main Settings Form Block */}
      <div className="bg-surface-container-lowest border border-outline-variant/60 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-on-surface mb-4 pb-2 border-b border-outline-variant/30 flex items-center gap-2">
          <span className="material-symbols-outlined text-lg text-primary">tune</span>
          Thông tin cơ bản
        </h3>

        <form onSubmit={handleUpdateProjectSettings} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
                Tên dự án <span className="text-error">*</span>
              </label>
              <input
                type="text"
                required
                disabled={!canEdit}
                value={editProjName}
                onChange={(e) => setEditProjName(e.target.value)}
                placeholder="Nhập tên dự án..."
                className="w-full px-3.5 py-2 bg-surface border border-outline-variant text-sm text-on-surface focus:outline-none focus:border-primary transition-all disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
                Mã dự án (Key)
              </label>
              <input
                type="text"
                disabled
                value={selectedProject.key}
                className="w-full px-3.5 py-2 bg-surface-container-high border border-outline-variant/60 text-sm font-mono font-semibold text-on-surface-variant cursor-not-allowed opacity-75"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
              Mô tả dự án
            </label>
            <textarea
              rows={3}
              disabled={!canEdit}
              value={editProjDesc}
              onChange={(e) => setEditProjDesc(e.target.value)}
              placeholder="Thêm mô tả về mục tiêu hoặc phạm vi của dự án..."
              className="w-full px-3.5 py-2 bg-surface border border-outline-variant text-sm text-on-surface focus:outline-none focus:border-primary transition-all disabled:opacity-50 resize-none"
            />
          </div>

          <div className="pt-2 border-t border-outline-variant/30">
            <h4 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-3">
              Kế hoạch & Trạng thái
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">
                  Ngày bắt đầu
                </label>
                <input
                  type="date"
                  disabled={!canEdit}
                  value={editProjStart}
                  onChange={(e) => setEditProjStart(e.target.value)}
                  className="w-full px-3 py-2 bg-surface border border-outline-variant text-sm text-on-surface focus:outline-none focus:border-primary transition-all disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">
                  Ngày mục tiêu
                </label>
                <input
                  type="date"
                  disabled={!canEdit}
                  value={editProjTarget}
                  onChange={(e) => setEditProjTarget(e.target.value)}
                  className="w-full px-3 py-2 bg-surface border border-outline-variant text-sm text-on-surface focus:outline-none focus:border-primary transition-all disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">
                  Trạng thái dự án
                </label>
                <select
                  disabled={!canEdit}
                  value={editProjStatus}
                  onChange={(e) => setEditProjStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-surface border border-outline-variant text-sm text-on-surface focus:outline-none focus:border-primary transition-all disabled:opacity-50"
                >
                  <option value="active">Đang hoạt động</option>
                  <option value="suspended">Tạm dừng</option>
                  <option value="archived">Lưu trữ</option>
                </select>
              </div>
            </div>
          </div>

          {canEdit && (
            <div className="pt-4 border-t border-outline-variant/30 flex justify-end">
              <button
                type="submit"
                disabled={updatingProject}
                className="px-5 py-2 bg-primary text-on-primary text-sm font-medium hover:opacity-95 transition-all disabled:opacity-50 cursor-pointer flex items-center gap-2 shadow-sm"
              >
                {updatingProject ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white animate-spin"></span>
                    <span>Đang lưu...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-lg">save</span>
                    <span>Lưu thay đổi</span>
                  </>
                )}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Danger Zone Section */}
      {selectedProject.role === "owner" && !isArchived && (
        <div className="bg-error-container/5 border border-error/20 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-error flex items-center gap-1.5 mb-1">
                <span className="material-symbols-outlined text-lg">warning</span>
                Lưu trữ dự án
              </h3>
              <p className="text-xs text-on-surface-variant max-w-xl">
                Chuyển dự án sang trạng thái lưu trữ để ẩn khỏi danh sách hiển thị chính. Tất cả công việc và dữ liệu dự án vẫn sẽ được bảo toàn an toàn.
              </p>
            </div>
            <button
              type="button"
              onClick={handleArchiveProject}
              className="px-4 py-2 bg-error/10 hover:bg-error/20 text-error border border-error/30 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">archive</span>
              Lưu trữ dự án
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

