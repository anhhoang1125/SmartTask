import React from "react";

interface IssueModalFooterProps {
  onCancel: () => void;
  submitLabel: string;
  submitting: boolean;
  submitDisabled?: boolean;
  cancelLabel?: string;
}

export const IssueModalFooter: React.FC<IssueModalFooterProps> = ({
  onCancel,
  submitLabel,
  submitting,
  submitDisabled,
  cancelLabel = "Hủy bỏ",
}) => (
  <div className="px-5 py-3 bg-white flex justify-end gap-3">
    <button
      type="button"
      onClick={onCancel}
      className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-low transition-colors cursor-pointer"
    >
      {cancelLabel}
    </button>
    <button
      type="submit"
      disabled={submitting || submitDisabled}
      className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container transition-colors disabled:opacity-60 cursor-pointer flex items-center gap-2"
    >
      {submitting && (
        <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
      )}
      {submitLabel}
    </button>
  </div>
);
