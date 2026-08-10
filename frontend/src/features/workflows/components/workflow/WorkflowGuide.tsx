import React from "react";

export const WorkflowGuide: React.FC<{ canEdit: boolean }> = ({ canEdit }) => (
  <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex gap-3">
    <span className="material-symbols-outlined text-primary text-[28px] mt-0.5 shrink-0">info</span>
    <div>
      <h4 className="font-bold text-on-surface font-body-md mb-1">Cấu hình workflow là gì?</h4>
      <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
        Workflow state là các cột trên bảng kanban. Mỗi trạng thái tương ứng một giai đoạn công việc.
      </p>
      <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed mt-1">
        Bạn chỉ cần đặt tên trạng thái như `To Do`, `Testing`, `Review`, `Done` và sắp xếp đúng thứ tự luồng làm việc.
      </p>
      {canEdit && (
        <p className="font-body-sm text-body-sm text-primary font-semibold mt-1">
          Bạn có thể sửa tên, đổi màu và đưa trạng thái lên hoặc xuống ngay trong danh sách.
        </p>
      )}
    </div>
  </div>
);
