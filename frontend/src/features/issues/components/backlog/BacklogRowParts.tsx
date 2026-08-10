import React from "react";

export const backlogGridClass =
  "grid grid-cols-[minmax(0,1fr)_84px_92px_120px] items-center gap-2";

export const Avatar: React.FC<{ name: string; className?: string }> = ({
  name,
  className = "",
}) => (
  <div
    className={`w-5 h-5 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center text-[9px] font-bold shrink-0 ${className}`}
    title={name}
  >
    {name.charAt(0).toUpperCase()}
  </div>
);

interface IssueCellProps {
  indentClass?: string;
  accentClass?: string;
  badgeClass: string;
  badgeLabel: string;
  issueKey: string;
  title: string;
  assigneeName?: string | null;
  metaLabel?: string;
  leadingIcon?: React.ReactNode;
  titleClassName?: string;
}

export const IssueCell: React.FC<IssueCellProps> = ({
  indentClass,
  accentClass,
  badgeClass,
  badgeLabel,
  issueKey,
  title,
  assigneeName,
  metaLabel,
  leadingIcon,
  titleClassName,
}) => (
  <div className={`flex items-center min-w-0 ${indentClass || ""}`}>
    <div className="flex items-center gap-2 min-w-0 flex-1">
      {leadingIcon}
      {accentClass && <span className={`w-0.5 h-4 rounded-full shrink-0 ${accentClass}`} />}
      <span
        className={`shrink-0 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${badgeClass}`}
      >
        {badgeLabel}
      </span>
      <span className="font-mono text-[11px] text-outline shrink-0">{issueKey}</span>
      <span className={`truncate min-w-0 ${titleClassName || "text-[13px] text-on-surface font-medium"}`}>
        {title}
      </span>
    </div>
    <div className="shrink-0 ml-2 flex items-center justify-end gap-2 w-24">
      <div className="w-5 flex justify-center">
        {assigneeName && <Avatar name={assigneeName} />}
      </div>
      <div className="w-14 flex justify-end">
        {metaLabel && (
          <span className="w-14 text-center text-[10px] font-semibold px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant border border-outline-variant/30">
            {metaLabel}
          </span>
        )}
      </div>
    </div>
  </div>
);

export const RowActions: React.FC<{
  item: any;
  onEdit: (item: any, e?: React.MouseEvent) => void;
  onAdd?: React.ReactNode;
}> = ({ item, onEdit, onAdd }) => (
  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-end gap-1 w-[120px] shrink-0">
    {onAdd}
    <button
      type="button"
      onClick={(e) => onEdit(item, e)}
      className="p-0.5 rounded hover:bg-surface-container text-on-surface-variant hover:text-primary material-symbols-outlined text-[16px] cursor-pointer"
      title="Sua"
    >
      edit
    </button>
  </div>
);

