import React, { useMemo, useState } from "react";
import type { Bug, Member, Project, UserStory, WorkItem, WorkflowState } from "../../../types";

interface BugTrackingViewProps {
  selectedProject: Project;
  tasks: WorkItem[];
  stories: UserStory[];
  states: WorkflowState[];
  members: Member[];
  loadingIssues: boolean;
  setActiveIssue: (issue: any) => void;
  setShowDetailModal: (show: boolean) => void;
  openCreateIssueModal: (params: {
    type: "bug";
    allowedTypes: ("epic" | "story" | "task" | "bug" | "subtask")[];
  }) => void;
}

export const BugTrackingView: React.FC<BugTrackingViewProps> = ({
  selectedProject,
  tasks,
  states,
  members,
  loadingIssues,
  setActiveIssue,
  setShowDetailModal,
  openCreateIssueModal,
}) => {
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Extract all bugs from tasks array where type === 'bug'
  const bugs = useMemo(() => {
    return tasks.filter(
      (item) => item.type === "bug" || Boolean((item as any).bugKey)
    ) as unknown as (Bug & WorkItem)[];
  }, [tasks]);

  // Compute Statistics
  const stats = useMemo(() => {
    const total = bugs.length;
    let criticalOrBlocker = 0;
    let openBugs = 0;
    let resolvedBugs = 0;

    bugs.forEach((b) => {
      const sev = (b.severity || "major").toLowerCase();
      if (sev === "critical" || sev === "blocker") {
        criticalOrBlocker++;
      }

      const stateObj = states.find((s) => s.id === b.statusId);
      if (stateObj?.isTerminal || stateObj?.category === "DONE") {
        resolvedBugs++;
      } else {
        openBugs++;
      }
    });

    const resolutionRate = total > 0 ? Math.round((resolvedBugs / total) * 100) : 100;

    return {
      total,
      criticalOrBlocker,
      openBugs,
      resolvedBugs,
      resolutionRate,
    };
  }, [bugs, states]);

  // Filtered Bugs
  const filteredBugs = useMemo(() => {
    return bugs.filter((bug) => {
      if (
        severityFilter !== "all" &&
        (bug.severity || "major").toLowerCase() !== severityFilter.toLowerCase()
      ) {
        return false;
      }

      if (statusFilter !== "all") {
        if (statusFilter === "open") {
          const stateObj = states.find((s) => s.id === bug.statusId);
          if (stateObj?.isTerminal || stateObj?.category === "DONE") return false;
        } else if (statusFilter === "closed") {
          const stateObj = states.find((s) => s.id === bug.statusId);
          if (!stateObj?.isTerminal && stateObj?.category !== "DONE") return false;
        } else if (bug.statusId !== statusFilter) {
          return false;
        }
      }

      if (
        priorityFilter !== "all" &&
        (bug.priority || "normal").toLowerCase() !== priorityFilter.toLowerCase()
      ) {
        return false;
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const keyMatch = (bug.bugKey || bug.taskKey || "").toLowerCase().includes(query);
        const titleMatch = bug.title.toLowerCase().includes(query);
        const descMatch = (bug.description || "").toLowerCase().includes(query);
        if (!keyMatch && !titleMatch && !descMatch) return false;
      }

      return true;
    });
  }, [bugs, severityFilter, statusFilter, priorityFilter, searchQuery, states]);

  const getSeverityBadge = (severity?: string) => {
    const sev = (severity || "major").toLowerCase();
    switch (sev) {
      case "blocker":
        return (
          <span className="inline-flex items-center gap-1 text-red-600 bg-red-50 px-2 py-0.5 rounded text-[11px] font-semibold border border-red-200">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
            Blocker
          </span>
        );
      case "critical":
        return (
          <span className="inline-flex items-center gap-1 text-rose-600 bg-rose-50 px-2 py-0.5 rounded text-[11px] font-semibold border border-rose-200">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            Critical
          </span>
        );
      case "major":
        return (
          <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[11px] font-medium border border-amber-200">
            Major
          </span>
        );
      case "minor":
      default:
        return (
          <span className="inline-flex items-center gap-1 text-slate-600 bg-slate-100 px-2 py-0.5 rounded text-[11px] font-medium border border-slate-200">
            Minor
          </span>
        );
    }
  };

  const getPriorityBadge = (priority?: string) => {
    const prio = (priority || "normal").toLowerCase();
    switch (prio) {
      case "highest":
      case "high":
        return (
          <span className="text-red-600 font-semibold text-xs inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">arrow_upward</span> High
          </span>
        );
      case "medium":
      case "normal":
        return (
          <span className="text-amber-600 font-medium text-xs inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">remove</span> Medium
          </span>
        );
      case "low":
      case "lowest":
      default:
        return (
          <span className="text-slate-500 font-medium text-xs inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">arrow_downward</span> Low
          </span>
        );
    }
  };

  const handleRowClick = (bug: Bug & WorkItem) => {
    setActiveIssue({
      ...bug,
      type: "bug",
    });
    setShowDetailModal(true);
  };

  const isFiltered =
    severityFilter !== "all" ||
    statusFilter !== "all" ||
    priorityFilter !== "all" ||
    searchQuery !== "";

  return (
    <div className="p-6 space-y-5 max-w-[1600px] mx-auto text-slate-800">
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span className="material-symbols-outlined text-red-500 text-[22px]">bug_report</span>
              Bug Tracking
            </h1>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-600 border border-slate-200">
              {stats.total} bugs
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi & quản lý lỗi sự cố trong dự án <strong className="text-slate-700 font-semibold">{selectedProject.name}</strong>
          </p>
        </div>

        <button
          onClick={() =>
            openCreateIssueModal({
              type: "bug",
              allowedTypes: ["bug"],
            })
          }
          className="bg-red-600 hover:bg-red-700 text-white font-semibold text-xs py-2 px-3.5 rounded-lg inline-flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-98 self-start sm:self-auto"
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          <span>Báo lỗi mới</span>
        </button>
      </div>

      {/* 2. Statistics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Tổng số Bug
            </p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{stats.total}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
            <span className="material-symbols-outlined text-[18px]">bug_report</span>
          </div>
        </div>

        <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-500">
              Nghiêm trọng (Critical/Blocker)
            </p>
            <p className="text-xl font-bold text-rose-600 mt-0.5">{stats.criticalOrBlocker}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
            <span className="material-symbols-outlined text-[18px]">warning</span>
          </div>
        </div>

        <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
              Đang mở (Open)
            </p>
            <p className="text-xl font-bold text-amber-600 mt-0.5">{stats.openBugs}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
            <span className="material-symbols-outlined text-[18px]">pending_actions</span>
          </div>
        </div>

        <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Tỷ lệ giải quyết
            </p>
            <p className="text-xl font-bold text-emerald-600 mt-0.5">{stats.resolutionRate}%</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
          </div>
        </div>
      </div>

      {/* 3. Toolbar & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          {/* Search Box */}
          <div className="relative flex-1 max-w-sm">
            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-[16px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm mã bug, tiêu đề..."
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-lg py-1.5 pl-8 pr-3 text-xs text-slate-800 focus:border-primary outline-none transition-all"
            />
          </div>

          {/* Severity */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg py-1.5 px-2.5 text-xs text-slate-700 focus:border-primary outline-none cursor-pointer"
          >
            <option value="all">Mức độ: Tất cả</option>
            <option value="blocker">Blocker</option>
            <option value="critical">Critical</option>
            <option value="major">Major</option>
            <option value="minor">Minor</option>
          </select>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg py-1.5 px-2.5 text-xs text-slate-700 focus:border-primary outline-none cursor-pointer"
          >
            <option value="all">Trạng thái: Tất cả</option>
            <option value="open">Đang mở (Unresolved)</option>
            <option value="closed">Đã xong / Đã đóng</option>
            {states.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>

          {/* Priority */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg py-1.5 px-2.5 text-xs text-slate-700 focus:border-primary outline-none cursor-pointer"
          >
            <option value="all">Độ ưu tiên: Tất cả</option>
            <option value="high">High / Highest</option>
            <option value="normal">Normal / Medium</option>
            <option value="low">Low / Lowest</option>
          </select>
        </div>

        {isFiltered && (
          <button
            onClick={() => {
              setSeverityFilter("all");
              setStatusFilter("all");
              setPriorityFilter("all");
              setSearchQuery("");
            }}
            className="text-xs text-slate-500 hover:text-red-600 font-medium cursor-pointer transition-colors"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* 4. Bug List Table */}
      <div className="border border-slate-200/80 bg-white rounded-xl overflow-hidden shadow-2xs">
        {loadingIssues ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2">
            <span className="w-6 h-6 border-2 border-slate-300 border-t-primary rounded-full animate-spin" />
            <p className="text-xs text-slate-400">Đang tải danh sách bug...</p>
          </div>
        ) : filteredBugs.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <span className="material-symbols-outlined text-3xl text-slate-300">
              check_circle
            </span>
            <p className="text-xs font-semibold text-slate-700">Không tìm thấy Bug nào</p>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              Không có lỗi nào phù hợp với bộ lọc hiện tại.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-2.5 px-4">Mã Bug</th>
                  <th className="py-2.5 px-4">Tiêu đề Bug</th>
                  <th className="py-2.5 px-4">Nghiêm trọng</th>
                  <th className="py-2.5 px-4">Độ ưu tiên</th>
                  <th className="py-2.5 px-4">Trạng thái</th>
                  <th className="py-2.5 px-4">Người thực hiện</th>
                  <th className="py-2.5 px-4">Ngày báo lỗi</th>
                  <th className="py-2.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredBugs.map((bug) => {
                  const stateObj = states.find((s) => s.id === bug.statusId);
                  const assigneeObj = members.find((m) => m.userId === bug.assigneeId);

                  return (
                    <tr
                      key={bug.id}
                      onClick={() => handleRowClick(bug)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                    >
                      <td className="py-3 px-4 font-mono font-semibold text-red-600 whitespace-nowrap">
                        {bug.bugKey || bug.taskKey || bug.id.slice(0, 8)}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800 max-w-md">
                        <div className="truncate font-semibold text-xs text-slate-900 group-hover:text-primary transition-colors">
                          {bug.title}
                        </div>
                        {bug.linkedTask && (
                          <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <span className="material-symbols-outlined text-[13px]">link</span>
                            <span>Task: {bug.linkedTask.taskKey || bug.linkedTask.title}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {getSeverityBadge(bug.severity)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {getPriorityBadge(bug.priority)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className="px-2 py-0.5 rounded text-[11px] font-medium inline-block"
                          style={{
                            backgroundColor: stateObj?.color ? `${stateObj.color}15` : "#3b82f615",
                            color: stateObj?.color || "#2563eb",
                            border: `1px solid ${stateObj?.color ? `${stateObj.color}30` : "#3b82f630"}`,
                          }}
                        >
                          {stateObj?.name || "Open"}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {assigneeObj ? (
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[10px]">
                              {assigneeObj.user.fullName?.charAt(0) || "U"}
                            </div>
                            <span className="text-slate-700 text-xs font-medium">
                              {assigneeObj.user.fullName}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-xs">Chưa phân công</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-400 whitespace-nowrap text-xs">
                        {bug.createdAt
                          ? new Date(bug.createdAt).toLocaleDateString("vi-VN")
                          : "Vừa xong"}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRowClick(bug);
                          }}
                          className="p-1 rounded text-slate-400 hover:text-primary hover:bg-slate-100 transition-colors"
                          title="Sửa Bug"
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
