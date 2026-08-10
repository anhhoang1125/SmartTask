import React, { useMemo, useState } from "react";
import type { Member, Project, UserStory, WorkItem, WorkflowState } from "../../../types";

interface MyTasksViewProps {
  selectedProject: Project;
  tasks: WorkItem[];
  stories: UserStory[];
  states: WorkflowState[];
  members: Member[];
  loadingIssues: boolean;
  user: { id: string; fullName?: string; email?: string } | null;
  setActiveIssue: (issue: any) => void;
  setShowDetailModal: (show: boolean) => void;
}

export const MyTasksView: React.FC<MyTasksViewProps> = ({
  selectedProject,
  tasks,
  stories,
  states,
  loadingIssues,
  user,
  setActiveIssue,
  setShowDetailModal,
}) => {
  const [typeFilter, setTypeFilter] = useState<"all" | "task" | "bug">("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Extract all items (tasks + bugs) assigned to current user
  const myItems = useMemo(() => {
    if (!user) return [];
    return tasks.filter((item) => {
      const isAssigned = item.assigneeId === user.id || item.assignee?.id === user.id;
      return isAssigned;
    });
  }, [tasks, user]);

  // Compute Statistics for user's assigned tasks
  const stats = useMemo(() => {
    const total = myItems.length;
    let inProgress = 0;
    let done = 0;
    let overdue = 0;

    const todayStr = new Date().toISOString().split("T")[0];

    myItems.forEach((item) => {
      const stateObj = states.find((s) => s.id === item.statusId);
      const isDone = stateObj?.isTerminal || stateObj?.category === "DONE";

      if (isDone) {
        done++;
      } else {
        inProgress++;
        if (item.dueDate && item.dueDate < todayStr) {
          overdue++;
        }
      }
    });

    return {
      total,
      inProgress,
      done,
      overdue,
    };
  }, [myItems, states]);

  // Filtered assigned items
  const filteredItems = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];

    return myItems.filter((item) => {
      // Type Filter
      if (typeFilter !== "all" && item.type !== typeFilter) {
        return false;
      }

      // Status Filter
      if (statusFilter !== "all") {
        const stateObj = states.find((s) => s.id === item.statusId);
        const isDone = stateObj?.isTerminal || stateObj?.category === "DONE";

        if (statusFilter === "in_progress" && isDone) return false;
        if (statusFilter === "done" && !isDone) return false;
        if (statusFilter === "overdue" && (isDone || !item.dueDate || item.dueDate >= todayStr)) return false;
        if (statusFilter !== "in_progress" && statusFilter !== "done" && statusFilter !== "overdue" && item.statusId !== statusFilter) {
          return false;
        }
      }

      // Priority Filter
      if (priorityFilter !== "all") {
        const prio = (item.priority || "normal").toLowerCase();
        if (priorityFilter === "high" && prio !== "high" && prio !== "highest") return false;
        if (priorityFilter === "medium" && prio !== "medium" && prio !== "normal") return false;
        if (priorityFilter === "low" && prio !== "low" && prio !== "lowest") return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const key = (item.taskKey || (item as any).bugKey || "").toLowerCase();
        const title = item.title.toLowerCase();
        if (!key.includes(q) && !title.includes(q)) return false;
      }

      return true;
    });
  }, [myItems, typeFilter, statusFilter, priorityFilter, searchQuery, states]);

  const handleRowClick = (item: WorkItem) => {
    setActiveIssue(item);
    setShowDetailModal(true);
  };

  const getPriorityBadge = (priority?: string) => {
    const prio = (priority || "normal").toLowerCase();
    switch (prio) {
      case "highest":
      case "high":
        return (
          <span className="text-red-600 font-semibold text-xs inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">arrow_upward</span> Cao
          </span>
        );
      case "medium":
      case "normal":
        return (
          <span className="text-amber-600 font-medium text-xs inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">remove</span> Trung bình
          </span>
        );
      case "low":
      case "lowest":
      default:
        return (
          <span className="text-slate-500 font-medium text-xs inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">arrow_downward</span> Thấp
          </span>
        );
    }
  };

  const isFiltered = typeFilter !== "all" || statusFilter !== "all" || priorityFilter !== "all" || searchQuery !== "";

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="w-full space-y-5 text-on-surface">
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-outline-variant/40">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-on-surface tracking-tight flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[22px]">assignment_ind</span>
              Công việc của tôi
            </h1>
            <span className="px-2 py-0.5 text-xs font-mono font-semibold bg-surface-container-high text-on-surface-variant border border-outline-variant">
              {stats.total} việc
            </span>
          </div>
          <p className="text-xs text-on-surface-variant mt-1">
            Danh sách tất cả Task và Bug được chỉ định trực tiếp cho bạn trong dự án <strong className="text-on-surface font-semibold">{selectedProject.name}</strong>
          </p>
        </div>
      </div>

      {/* 2. Stats Grid - Sharp Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface-container-lowest border border-outline-variant/60 p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Tổng số công việc
            </p>
            <p className="text-xl font-bold text-on-surface mt-0.5">{stats.total}</p>
          </div>
          <div className="w-8 h-8 bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
            <span className="material-symbols-outlined text-[18px]">task</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/60 p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
              Đang thực hiện
            </p>
            <p className="text-xl font-bold text-amber-600 mt-0.5">{stats.inProgress}</p>
          </div>
          <div className="w-8 h-8 bg-amber-500/10 text-amber-600 flex items-center justify-center border border-amber-500/20">
            <span className="material-symbols-outlined text-[18px]">pending</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/60 p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Đã hoàn thành
            </p>
            <p className="text-xl font-bold text-emerald-600 mt-0.5">{stats.done}</p>
          </div>
          <div className="w-8 h-8 bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-500/20">
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/60 p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-error">
              Quá hạn
            </p>
            <p className="text-xl font-bold text-error mt-0.5">{stats.overdue}</p>
          </div>
          <div className="w-8 h-8 bg-error-container/20 text-error flex items-center justify-center border border-error/30">
            <span className="material-symbols-outlined text-[18px]">alarm_off</span>
          </div>
        </div>
      </div>

      {/* 3. Toolbar Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          {/* Search Input */}
          <div className="relative flex-1 max-w-sm">
            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[16px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm công việc của tôi..."
              className="w-full bg-surface border border-outline-variant py-1.5 pl-8 pr-3 text-xs text-on-surface focus:border-primary outline-none transition-all"
            />
          </div>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="bg-surface border border-outline-variant py-1.5 px-2.5 text-xs text-on-surface focus:border-primary outline-none cursor-pointer"
          >
            <option value="all">Loại: Tất cả</option>
            <option value="task">Task</option>
            <option value="bug">Bug</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-surface border border-outline-variant py-1.5 px-2.5 text-xs text-on-surface focus:border-primary outline-none cursor-pointer"
          >
            <option value="all">Trạng thái: Tất cả</option>
            <option value="in_progress">Đang thực hiện</option>
            <option value="done">Đã hoàn thành</option>
            <option value="overdue">Quá hạn</option>
            {states.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-surface border border-outline-variant py-1.5 px-2.5 text-xs text-on-surface focus:border-primary outline-none cursor-pointer"
          >
            <option value="all">Độ ưu tiên: Tất cả</option>
            <option value="high">Cao (High/Highest)</option>
            <option value="medium">Trung bình</option>
            <option value="low">Thấp (Low/Lowest)</option>
          </select>
        </div>

        {isFiltered && (
          <button
            onClick={() => {
              setTypeFilter("all");
              setStatusFilter("all");
              setPriorityFilter("all");
              setSearchQuery("");
            }}
            className="text-xs text-on-surface-variant hover:text-error font-medium cursor-pointer transition-colors"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* 4. Main Tasks Table */}
      <div className="border border-outline-variant/60 bg-surface-container-lowest overflow-hidden shadow-2xs">
        {loadingIssues ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2">
            <span className="w-6 h-6 border-2 border-outline-variant border-t-primary animate-spin" />
            <p className="text-xs text-on-surface-variant">Đang tải công việc của bạn...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <span className="material-symbols-outlined text-3xl text-on-surface-variant opacity-60">
              assignment_turned_in
            </span>
            <p className="text-xs font-semibold text-on-surface">Không có công việc nào</p>
            <p className="text-xs text-on-surface-variant max-w-xs mx-auto">
              Bạn không có công việc nào được phân công hoặc phù hợp với bộ lọc hiện tại.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-high/60 border-b border-outline-variant/60 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                  <th className="py-2.5 px-4">Mã</th>
                  <th className="py-2.5 px-4">Loại</th>
                  <th className="py-2.5 px-4">Tiêu đề công việc</th>
                  <th className="py-2.5 px-4">Độ ưu tiên</th>
                  <th className="py-2.5 px-4">Trạng thái</th>
                  <th className="py-2.5 px-4">Ngày bắt đầu</th>
                  <th className="py-2.5 px-4">Hạn hoàn thành</th>
                  <th className="py-2.5 px-4 text-center">Thời gian (h)</th>
                  <th className="py-2.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30 text-xs">
                {filteredItems.map((item) => {
                  const stateObj = states.find((s) => s.id === item.statusId);
                  const isDone = stateObj?.isTerminal || stateObj?.category === "DONE";
                  const isOverdue = !isDone && Boolean(item.dueDate) && item.dueDate! < todayStr;
                  const itemKey = item.taskKey || (item as any).bugKey || item.id.slice(0, 8);

                  // Find parent story title if exists
                  const parentStory = stories.find((s) => s.id === item.storyId);

                  return (
                    <tr
                      key={item.id}
                      onClick={() => handleRowClick(item)}
                      className="hover:bg-surface-container-high/40 transition-colors cursor-pointer group"
                    >
                      {/* Key */}
                      <td className="py-3 px-4 font-mono font-semibold text-primary whitespace-nowrap">
                        {itemKey}
                      </td>

                      {/* Type Badge */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        {item.type === "bug" ? (
                          <span className="inline-flex items-center gap-1 text-rose-600 bg-rose-500/10 px-2 py-0.5 text-[11px] font-semibold border border-rose-500/20">
                            <span className="material-symbols-outlined text-[13px]">bug_report</span>
                            Bug
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-blue-600 bg-blue-500/10 px-2 py-0.5 text-[11px] font-semibold border border-blue-500/20">
                            <span className="material-symbols-outlined text-[13px]">check_box</span>
                            Task
                          </span>
                        )}
                      </td>

                      {/* Title & Story Link */}
                      <td className="py-3 px-4 font-medium text-on-surface max-w-md">
                        <div className="truncate font-semibold text-xs text-on-surface group-hover:text-primary transition-colors">
                          {item.title}
                        </div>
                        {parentStory && (
                          <div className="text-[11px] text-on-surface-variant flex items-center gap-1 mt-0.5">
                            <span className="material-symbols-outlined text-[13px]">menu_book</span>
                            <span>Story: {parentStory.storyKey} - {parentStory.title}</span>
                          </div>
                        )}
                      </td>

                      {/* Priority */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        {getPriorityBadge(item.priority)}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className="px-2 py-0.5 text-[11px] font-medium inline-block border"
                          style={{
                            backgroundColor: stateObj?.color ? `${stateObj.color}15` : "#3b82f615",
                            color: stateObj?.color || "#2563eb",
                            borderColor: stateObj?.color ? `${stateObj.color}30` : "#3b82f630",
                          }}
                        >
                          {stateObj?.name || "Open"}
                        </span>
                      </td>

                      {/* Start Date */}
                      <td className="py-3 px-4 text-on-surface-variant whitespace-nowrap text-xs font-mono">
                        {item.startDate ? item.startDate : "—"}
                      </td>

                      {/* Due Date */}
                      <td className="py-3 px-4 whitespace-nowrap text-xs font-mono">
                        {item.dueDate ? (
                          <span className={isOverdue ? "text-error font-bold flex items-center gap-1" : "text-on-surface-variant"}>
                            {isOverdue && <span className="material-symbols-outlined text-[14px]">warning</span>}
                            {item.dueDate}
                          </span>
                        ) : (
                          <span className="text-on-surface-variant/60">—</span>
                        )}
                      </td>

                      {/* Hours */}
                      <td className="py-3 px-4 text-center whitespace-nowrap text-xs font-mono">
                        <span className="text-on-surface font-medium">{item.loggedHours || 0}h</span>
                        {item.estimatedHours ? (
                          <span className="text-on-surface-variant/70"> / {item.estimatedHours}h</span>
                        ) : null}
                      </td>

                      {/* Action */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRowClick(item);
                          }}
                          className="p-1 text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors"
                          title="Xem / Sửa chi tiết"
                        >
                          <span className="material-symbols-outlined text-[16px]">edit</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
