import React, { useEffect, useState } from "react";
import type { Sprint } from "../../../types";

interface SprintFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Sprint | null;
  onSubmit: (data: {
    name: string;
    goal?: string;
    startDate?: string;
    endDate?: string;
    status?: string;
  }) => Promise<void>;
}

export const SprintFormModal: React.FC<SprintFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSubmit,
}) => {
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("future");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || "");
      setGoal(initialData.goal || "");
      setStartDate(initialData.startDate ? initialData.startDate.split("T")[0] : "");
      setEndDate(initialData.endDate ? initialData.endDate.split("T")[0] : "");
      setStatus(initialData.status || "future");
    } else {
      setName("");
      setGoal("");
      setStartDate("");
      setEndDate("");
      setStatus("future");
    }
    setError("");
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Tên Sprint là bắt buộc");
      return;
    }
    try {
      setSubmitting(true);
      setError("");
      await onSubmit({
        name: name.trim(),
        goal: goal.trim() || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        status,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || "Đã xảy ra lỗi khi lưu Sprint");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-surface-container-lowest border border-outline-variant w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-high/50 flex items-center justify-between">
          <h2 className="text-base font-bold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">directions_run</span>
            <span>{initialData ? "Chỉnh sửa Sprint" : "Tạo Sprint mới"}</span>
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-error-container/20 border border-error/30 text-error text-xs font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">error</span>
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-on-surface uppercase tracking-wider mb-1">
              Tên Sprint <span className="text-error">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Sprint 1 - Authentication & Core UI"
              className="w-full bg-surface border border-outline-variant py-2 px-3 text-xs text-on-surface focus:border-primary outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface uppercase tracking-wider mb-1">
              Mục tiêu Sprint (Sprint Goal)
            </label>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              rows={3}
              placeholder="VD: Hoàn thành luồng đăng nhập và giao diện Dashboard chính..."
              className="w-full bg-surface border border-outline-variant py-2 px-3 text-xs text-on-surface focus:border-primary outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-on-surface uppercase tracking-wider mb-1">
                Trạng thái
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-surface border border-outline-variant py-2 px-3 text-xs text-on-surface focus:border-primary outline-none cursor-pointer"
              >
                <option value="future">Chưa bắt đầu (Future)</option>
                <option value="active">Đang diễn ra (Active)</option>
                <option value="completed">Đã hoàn thành (Completed)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-on-surface uppercase tracking-wider mb-1">
                Ngày bắt đầu
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-surface border border-outline-variant py-2 px-3 text-xs text-on-surface focus:border-primary outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface uppercase tracking-wider mb-1">
              Ngày kết thúc dự kiến
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-surface border border-outline-variant py-2 px-3 text-xs text-on-surface focus:border-primary outline-none"
            />
          </div>

          <div className="pt-3 border-t border-outline-variant/60 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-surface-container-high hover:bg-surface-container text-on-surface text-xs font-semibold border border-outline-variant transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-primary text-on-primary text-xs font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
            >
              {submitting && <span className="w-3.5 h-3.5 border-2 border-on-primary border-t-transparent animate-spin inline-block" />}
              <span>{initialData ? "Lưu thay đổi" : "Tạo Sprint"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
