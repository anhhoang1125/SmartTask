import React from "react";

interface InviteMemberCardProps {
  inviteEmail: string;
  setInviteEmail: (val: string) => void;
  inviteRole: string;
  setInviteRole: (val: string) => void;
  inviteError: string | null;
  setInviteError: (val: string | null) => void;
  inviting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const InviteMemberCard: React.FC<InviteMemberCardProps> = ({
  inviteEmail,
  setInviteEmail,
  inviteRole,
  setInviteRole,
  inviteError,
  setInviteError,
  inviting,
  onSubmit,
}) => (
  <div className="glass-card rounded-xl p-6 flex flex-col gap-4">
    <div>
      <h3 className="font-headline-sm text-headline-sm text-on-surface">
        Mời thành viên
      </h3>
      <p className="mt-1 text-sm text-on-surface-variant">
        Thêm thành viên bằng email và gán vai trò ngay từ đầu.
      </p>
    </div>

    {inviteError && (
      <div className="bg-error-container/20 border border-error-container text-error p-3 rounded-lg font-body-sm text-body-sm flex justify-between items-center">
        <span>{inviteError}</span>
        <button type="button" onClick={() => setInviteError(null)} className="font-bold text-lg">
          &times;
        </button>
      </div>
    )}

    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block font-label-md text-label-md text-on-surface mb-unit">
          Email
        </label>
        <input
          type="email"
          required
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          placeholder="name@company.com"
          className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg font-body-sm text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-secondary-container transition-all"
        />
      </div>

      <div>
        <label className="block font-label-md text-label-md text-on-surface mb-unit">
          Vai trò
        </label>
        <select
          value={inviteRole}
          onChange={(e) => setInviteRole(e.target.value)}
          className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg font-body-sm text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-secondary-container transition-all"
        >
          <option value="admin">Admin — Quản lý toàn bộ dự án & cài đặt</option>
          <option value="pm">PM (Project Manager) — Lập kế hoạch, Sprint, Release</option>
          <option value="developer">Developer — Phát triển tính năng & xử lý Task</option>
          <option value="tester">Tester — Kiểm thử & duyệt Bug</option>
          <option value="viewer">Viewer — Chỉ xem, không chỉnh sửa</option>
        </select>
        <p className="mt-1 text-xs text-on-surface-variant">
          Chọn vai trò phù hợp với nhiệm vụ của thành viên trong dự án.
        </p>
      </div>

      <button
        type="submit"
        disabled={inviting}
        className="w-full bg-primary text-on-primary py-2 rounded-lg font-label-md text-label-md hover:bg-primary-container transition-all disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2 shadow-sm"
      >
        {inviting && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>}
        Gửi lời mời
      </button>
    </form>
  </div>
);

