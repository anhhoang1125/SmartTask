import React from "react";

export const WorkflowLegend: React.FC = () => (
  <div className="glass-card rounded-xl p-5 flex flex-col gap-3">
    <h4 className="font-bold text-sm text-on-surface flex items-center gap-1.5">
      <span className="material-symbols-outlined text-[16px] text-primary">help</span>
      Nhóm trạng thái
    </h4>
    <div className="space-y-2.5">
      <div className="flex items-start gap-2.5">
        <span className="w-2.5 h-2.5 rounded-full bg-slate-500 mt-1 shrink-0"></span>
        <div>
          <p className="text-xs font-bold text-on-surface">Chưa bắt đầu</p>
          <p className="text-xs text-on-surface-variant">Ví dụ: To Do, Open, Backlog, Blocked.</p>
        </div>
      </div>
      <div className="flex items-start gap-2.5">
        <span className="w-2.5 h-2.5 rounded-full bg-blue-500 mt-1 shrink-0"></span>
        <div>
          <p className="text-xs font-bold text-on-surface">Đang thực hiện</p>
          <p className="text-xs text-on-surface-variant">Ví dụ: In Progress, Testing, Review.</p>
        </div>
      </div>
      <div className="flex items-start gap-2.5">
        <span className="w-2.5 h-2.5 rounded-full bg-green-600 mt-1 shrink-0"></span>
        <div>
          <p className="text-xs font-bold text-on-surface">Hoàn tất</p>
          <p className="text-xs text-on-surface-variant">Ví dụ: Done, Resolved, Released.</p>
        </div>
      </div>
    </div>
  </div>
);
