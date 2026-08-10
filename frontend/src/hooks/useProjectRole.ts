// =============================================================================
// SMARTTASK — useProjectRole Hook
// Kiểm tra quyền của người dùng hiện tại trong dự án theo 5 vai trò mới.
// =============================================================================

export type ProjectRole = 'owner' | 'admin' | 'pm' | 'developer' | 'tester' | 'viewer';

export interface ProjectPermissions {
  /** Toàn quyền cài đặt và xóa dự án */
  canManageProject: boolean;
  /** Mời/xóa thành viên, đổi role */
  canManageMembers: boolean;
  /** Tạo/xóa Sprint, Release, Epic, Story */
  canManagePlanning: boolean;
  /** Tạo và cập nhật Task */
  canCreateTask: boolean;
  /** Tạo và cập nhật Bug */
  canCreateBug: boolean;
  /** Ghi nhận Time Log */
  canLogTime: boolean;
  /** Chuyển Task sang Resolved/In Review */
  canTransitionDev: boolean;
  /** Duyệt/Đóng/Reopen Bug (QA) */
  canTransitionQA: boolean;
  /** Chỉ có quyền xem, không được thao tác */
  isViewer: boolean;
  /** Role hiện tại */
  role: ProjectRole;
}

/**
 * Hook trả về bộ quyền đã tính sẵn dựa trên role của user trong project.
 * 
 * @example
 * const { canCreateBug, canManageMembers } = useProjectRole(selectedProject.role);
 */
export function useProjectRole(projectRole: string): ProjectPermissions {
  const role = (projectRole || 'viewer') as ProjectRole;

  return {
    role,
    canManageProject:  ['owner', 'admin'].includes(role),
    canManageMembers:  ['owner', 'admin', 'pm'].includes(role),
    canManagePlanning: ['owner', 'admin', 'pm'].includes(role),
    canCreateTask:     ['owner', 'admin', 'pm', 'developer', 'tester'].includes(role),
    canCreateBug:      ['owner', 'admin', 'pm', 'developer', 'tester'].includes(role),
    canLogTime:        ['owner', 'admin', 'pm', 'developer', 'tester'].includes(role),
    canTransitionDev:  ['owner', 'admin', 'pm', 'developer'].includes(role),
    canTransitionQA:   ['owner', 'admin', 'pm', 'tester'].includes(role),
    isViewer:          role === 'viewer',
  };
}

/** Labels tiếng Việt cho vai trò */
export const ROLE_LABELS: Record<string, string> = {
  owner:     'Owner',
  admin:     'Admin',
  pm:        'Project Manager',
  developer: 'Developer',
  tester:    'Tester',
  viewer:    'Viewer',
};

/** Màu badge Tailwind cho từng vai trò */
export const ROLE_BADGE_CLASSES: Record<string, string> = {
  owner:     'bg-amber-100 text-amber-700 border border-amber-300',
  admin:     'bg-red-100 text-red-700 border border-red-300',
  pm:        'bg-purple-100 text-purple-700 border border-purple-300',
  developer: 'bg-blue-100 text-blue-700 border border-blue-300',
  tester:    'bg-green-100 text-green-700 border border-green-300',
  viewer:    'bg-gray-100 text-gray-600 border border-gray-300',
};
