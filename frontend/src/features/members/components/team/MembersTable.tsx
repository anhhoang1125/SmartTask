import React from "react";
import type { Member, Project } from "../../../../types";
import { useProjectRole, ROLE_LABELS, ROLE_BADGE_CLASSES } from "../../../../hooks/useProjectRole";

interface MembersTableProps {
  selectedProject: Project;
  members: Member[];
  loadingMembers: boolean;
  currentUserId?: string;
  onUpdateRole: (userId: string, role: string) => void;
  onRemoveMember: (userId: string) => void;
}

export const MembersTable: React.FC<MembersTableProps> = ({
  selectedProject,
  members,
  loadingMembers,
  currentUserId,
  onUpdateRole,
  onRemoveMember,
}) => {
  const { canManageMembers } = useProjectRole(selectedProject.role);
  const canManage = canManageMembers;

  return (
    <div className="glass-card rounded-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-lowest">
        <h3 className="font-headline-sm text-headline-sm text-on-surface">
          Danh sách thành viên
        </h3>
        <p className="mt-1 text-sm text-on-surface-variant">
          Quản lý quyền truy cập và thành viên tham gia dự án.
        </p>
      </div>

      {loadingMembers ? (
        <div className="flex justify-center py-10">
          <span className="w-8 h-8 border-3 border-outline-variant border-t-primary rounded-full animate-spin"></span>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-body-sm text-body-sm">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low text-on-surface-variant font-label-md text-label-md">
                <th className="px-6 py-3">Họ và tên</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Vai trò</th>
                <th className="px-6 py-3 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => {
                const canRemove =
                  member.role !== "owner" &&
                  (canManage || member.userId === currentUserId);

                return (
                  <tr
                    key={member.userId}
                    className="border-b border-outline-variant hover:bg-surface-container-lowest transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-xs">
                          {member.user.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-on-surface">
                            {member.user.fullName}
                          </div>
                          <div className="text-xs text-on-surface-variant">
                            Tham gia {new Date(member.joinedAt).toLocaleDateString("vi-VN")}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-on-surface-variant">
                      {member.user.email}
                    </td>
                    <td className="px-6 py-4">
                      {member.role === "owner" ? (
                        <span className={`px-2 py-0.5 rounded-full font-label-md text-label-md text-xs ${ROLE_BADGE_CLASSES['owner']}`}>
                          Owner
                        </span>
                      ) : (
                        <select
                          value={member.role}
                          onChange={(e) => onUpdateRole(member.userId, e.target.value)}
                          disabled={!canManage}
                          className="bg-transparent border border-outline-variant rounded px-2 py-1 focus:outline-none focus:border-primary font-body-sm text-body-sm"
                        >
                          <option value="admin">Admin</option>
                          <option value="pm">PM</option>
                          <option value="developer">Developer</option>
                          <option value="tester">Tester</option>
                          <option value="viewer">Viewer</option>
                        </select>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {canRemove ? (
                        <button
                          type="button"
                          onClick={() => onRemoveMember(member.userId)}
                          className="text-error hover:bg-error-container/10 p-1.5 rounded transition-colors cursor-pointer"
                          title={member.userId === currentUserId ? "Rời dự án" : "Xóa khỏi dự án"}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {member.userId === currentUserId ? "logout" : "delete"}
                          </span>
                        </button>
                      ) : (
                        <span className="text-outline text-[12px]">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
