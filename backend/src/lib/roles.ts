// =============================================================================
// SMARTTASK — Project Role Definitions (RBAC)
// =============================================================================
// Vai trò: owner · admin · pm · developer · tester · viewer
// Thứ tự ưu tiên: owner > admin > pm > developer = tester > viewer
// =============================================================================

export const PROJECT_ROLES = ['owner', 'admin', 'pm', 'developer', 'tester', 'viewer'] as const;
export type ProjectRole = typeof PROJECT_ROLES[number];

/** Các role được phép gán khi mời thành viên (owner không được gán qua invite) */
export const ASSIGNABLE_ROLES = ['admin', 'pm', 'developer', 'tester', 'viewer'] as const;

// --- Permission Groups ---

/** Quản lý cài đặt dự án, xóa/archive dự án */
export const CAN_MANAGE_PROJECT = ['owner', 'admin'] as ProjectRole[];

/** Mời thành viên, đổi role, xóa thành viên khỏi dự án */
export const CAN_MANAGE_MEMBERS = ['owner', 'admin', 'pm'] as ProjectRole[];

/** Tạo/cập nhật/xóa Sprint, Release, Epic, Story */
export const CAN_MANAGE_PLANNING = ['owner', 'admin', 'pm'] as ProjectRole[];

/** Tạo Task (Developer, Tester cũng tạo được) */
export const CAN_CREATE_TASK = ['owner', 'admin', 'pm', 'developer', 'tester'] as ProjectRole[];

/** Tạo Bug Report (Tester là vai trò chính) */
export const CAN_CREATE_BUG = ['owner', 'admin', 'pm', 'developer', 'tester'] as ProjectRole[];

/** Ghi nhận giờ làm việc (Time Log) */
export const CAN_LOG_TIME = ['owner', 'admin', 'pm', 'developer', 'tester'] as ProjectRole[];

/** Chuyển trạng thái Task sang Resolved/In Review (Developer làm xong) */
export const CAN_TRANSITION_DEV = ['owner', 'admin', 'pm', 'developer'] as ProjectRole[];

/** Duyệt / Đóng Bug — Closed hoặc Reopened (Tester kiểm thử) */
export const CAN_TRANSITION_QA = ['owner', 'admin', 'pm', 'tester'] as ProjectRole[];

/** Cấu hình Workflow States (chỉ Admin cấp cao) */
export const CAN_CONFIGURE_WORKFLOW = ['owner', 'admin'] as ProjectRole[];

/** Xem toàn bộ dữ liệu dự án (tất cả thành viên) */
export const CAN_VIEW = ['owner', 'admin', 'pm', 'developer', 'tester', 'viewer'] as ProjectRole[];

// --- Helper ---

/** Kiểm tra xem role có trong nhóm quyền cho phép hay không */
export function hasPermission(role: string, allowedRoles: readonly ProjectRole[]): boolean {
  return (allowedRoles as readonly string[]).includes(role);
}

/** Labels hiển thị tiếng Việt cho từng role */
export const ROLE_LABELS: Record<ProjectRole, string> = {
  owner:     'Owner',
  admin:     'Admin',
  pm:        'Project Manager',
  developer: 'Developer',
  tester:    'Tester',
  viewer:    'Viewer',
};

/** Màu badge cho từng role (Tailwind classes) */
export const ROLE_COLORS: Record<ProjectRole, string> = {
  owner:     'bg-amber-100 text-amber-700 border-amber-300',
  admin:     'bg-red-100 text-red-700 border-red-300',
  pm:        'bg-purple-100 text-purple-700 border-purple-300',
  developer: 'bg-blue-100 text-blue-700 border-blue-300',
  tester:    'bg-green-100 text-green-700 border-green-300',
  viewer:    'bg-gray-100 text-gray-600 border-gray-300',
};
