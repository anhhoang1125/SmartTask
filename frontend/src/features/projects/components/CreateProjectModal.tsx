import React from "react";

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  creating: boolean;
  createError: string | null;
  projectName: string;
  projectKey: string;
  projectDescription: string;
  projectStartDate: string;
  projectTargetDate: string;
  onNameChange: (value: string) => void;
  onKeyChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onStartDateChange: (value: string) => void;
  onTargetDateChange: (value: string) => void;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  creating,
  createError,
  projectName,
  projectKey,
  projectDescription,
  projectStartDate,
  projectTargetDate,
  onNameChange,
  onKeyChange,
  onDescriptionChange,
  onStartDateChange,
  onTargetDateChange,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
          <h3 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">create_new_folder</span>
            Tạo dự án mới
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-on-surface-variant hover:text-on-surface text-xl cursor-pointer"
          >
            &times;
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="p-6 space-y-4">
            {createError && (
              <div className="bg-error-container/20 border border-error-container text-error p-3 rounded-lg font-body-sm text-body-sm">
                {createError}
              </div>
            )}

            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-unit" htmlFor="projName">
                Tên dự án
              </label>
              <input
                type="text"
                required
                id="projName"
                value={projectName}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Ví dụ: Project Phoenix Replatform"
                className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg font-body-sm text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-secondary-container transition-all"
              />
            </div>

            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-unit" htmlFor="projKey">
                Mã dự án (Key)
              </label>
              <input
                type="text"
                required
                id="projKey"
                value={projectKey}
                onChange={(e) => onKeyChange(e.target.value.toUpperCase().trim())}
                placeholder="Ví dụ: PHX"
                maxLength={10}
                className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg font-mono-sm text-mono-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-secondary-container transition-all"
              />
              <p className="font-label-md text-label-md text-on-surface-variant mt-1">
                Key viết hoa (2-10 ký tự), dùng làm tiền tố cho mã Task.
              </p>
            </div>

            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-unit" htmlFor="projDesc">
                Mô tả ngắn
              </label>
              <textarea
                id="projDesc"
                value={projectDescription}
                onChange={(e) => onDescriptionChange(e.target.value)}
                placeholder="Mô tả tóm tắt mục tiêu, phạm vi hoặc kiến trúc công nghệ của dự án..."
                rows={3}
                className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg font-body-sm text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-secondary-container transition-all"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-unit" htmlFor="projStart">
                  Ngày bắt đầu
                </label>
                <input
                  type="date"
                  id="projStart"
                  value={projectStartDate}
                  onChange={(e) => onStartDateChange(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg font-body-sm text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-secondary-container transition-all"
                />
              </div>
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-unit" htmlFor="projTarget">
                  Ngày mục tiêu
                </label>
                <input
                  type="date"
                  id="projTarget"
                  value={projectTargetDate}
                  onChange={(e) => onTargetDateChange(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg font-body-sm text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-secondary-container transition-all"
                />
              </div>
            </div>
          </div>

          <div className="px-6 py-4 border-t border-outline-variant bg-surface-container-low flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-lowest transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 bg-primary text-on-primary rounded-lg font-label-md text-label-md hover:bg-primary-container transition-colors disabled:opacity-60 cursor-pointer flex items-center gap-2"
            >
              {creating && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>}
              Tạo dự án
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
