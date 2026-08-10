import React, { useState, useEffect } from "react";
import type { Release } from "../../../types";

interface ReleaseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    version?: string;
    description?: string;
    status: string;
    startDate?: string;
    releaseDate?: string;
  }) => Promise<void>;
  initialData?: Release | null;
}

export const ReleaseFormModal: React.FC<ReleaseFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}) => {
  const [name, setName] = useState("");
  const [version, setVersion] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("unreleased");
  const [startDate, setStartDate] = useState("");
  const [releaseDate, setReleaseDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || "");
      setVersion(initialData.version || "");
      setDescription(initialData.description || "");
      setStatus(initialData.status || "unreleased");
      setStartDate(initialData.startDate ? initialData.startDate.split("T")[0] : "");
      setReleaseDate(initialData.releaseDate ? initialData.releaseDate.split("T")[0] : "");
    } else {
      setName("");
      setVersion("");
      setDescription("");
      setStatus("unreleased");
      setStartDate("");
      setReleaseDate("");
    }
    setError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Tên phiên bản là bắt buộc");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await onSubmit({
        name: name.trim(),
        version: version.trim() || undefined,
        description: description.trim() || undefined,
        status,
        startDate: startDate || undefined,
        releaseDate: releaseDate || undefined,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || "Đã xảy ra lỗi");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-surface-container-lowest border border-outline-variant w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-high/40">
          <h2 className="text-base font-bold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">new_releases</span>
            {initialData ? "Chỉnh sửa Release" : "Tạo Release mới"}
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 bg-error-container/20 border border-error/40 text-error text-xs flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">error</span>
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1">
              Tên phiên bản <span className="text-error">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Release Version 1.2.0 - Core Feature"
              className="w-full bg-surface border border-outline-variant py-2 px-3 text-xs text-on-surface focus:border-primary outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                Mã phiên bản (Version Tag)
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="v1.2.0"
                className="w-full bg-surface border border-outline-variant py-2 px-3 text-xs text-on-surface focus:border-primary outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                Trạng thái
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-surface border border-outline-variant py-2 px-3 text-xs text-on-surface focus:border-primary outline-none cursor-pointer"
              >
                <option value="unreleased">Chưa phát hành (Unreleased)</option>
                <option value="released">Đã phát hành (Released)</option>
                <option value="archived">Đã lưu trữ (Archived)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                Ngày bắt đầu
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-surface border border-outline-variant py-2 px-3 text-xs text-on-surface focus:border-primary outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                Ngày phát hành dự kiến
              </label>
              <input
                type="date"
                value={releaseDate}
                onChange={(e) => setReleaseDate(e.target.value)}
                className="w-full bg-surface border border-outline-variant py-2 px-3 text-xs text-on-surface focus:border-primary outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1">
              Mô tả chi tiết
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Mô tả danh sách tính năng chính, mục tiêu của đợt phát hành..."
              className="w-full bg-surface border border-outline-variant py-2 px-3 text-xs text-on-surface focus:border-primary outline-none resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-outline-variant/60 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-outline-variant text-xs font-medium text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-primary text-on-primary text-xs font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
            >
              {submitting && <span className="w-3.5 h-3.5 border-2 border-on-primary border-t-transparent animate-spin" />}
              <span>{initialData ? "Lưu thay đổi" : "Tạo Release"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
