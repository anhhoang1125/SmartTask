import React, { useEffect, useState } from "react";
import type { Member, Project, WorkflowState, WorkItem } from "../../../types";
import { API_URL } from "../../../lib/api";
import { MiniCalendar } from "./MiniCalendar";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";

interface ReportsViewProps {
  selectedProject: Project;
  members: Member[];
  states: WorkflowState[];
  authorizedFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  tasks?: WorkItem[];
  setActiveIssue?: (val: any) => void;
  setShowDetailModal?: (val: boolean) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  selectedProject,
  authorizedFetch,
  tasks,
  setActiveIssue,
  setShowDetailModal,
}) => {
  const getInitialMonthRange = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    return { start, end };
  };

  const initialRange = getInitialMonthRange();
  const [startDate, setStartDate] = useState<Date>(initialRange.start);
  const [endDate, setEndDate] = useState<Date>(initialRange.end);
  const [showCalendar, setShowCalendar] = useState(false);

  const [activeTab, setActiveTab] = useState<"summary" | "performance" | "charts" | "risks">("summary");
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const [targetKpiHours, setTargetKpiHours] = useState<number>(160);
  const [showKpiModal, setShowKpiModal] = useState<boolean>(false);
  const [tempKpiInput, setTempKpiInput] = useState<string>("160");

  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [showAiSection, setShowAiSection] = useState<boolean>(false);
  const [aiSummaryText, setAiSummaryText] = useState<string | null>(null);

  const handleIssueClick = (item: any) => {
    if (setActiveIssue && setShowDetailModal) {
      const foundTask = tasks?.find((t) => t.id === item.id);
      if (foundTask) {
        setActiveIssue(foundTask);
      } else {
        setActiveIssue({
          id: item.id,
          taskKey: item.key,
          title: item.title,
          type: item.itemType || "task",
          statusId: item.statusId || "",
          priority: item.priority || "normal",
        });
      }
      setShowDetailModal(true);
    }
  };

  const handleRunAiAnalysis = async () => {
    setAiLoading(true);
    setShowAiSection(true);
    try {
      const startStr = startDate.toISOString().split("T")[0];
      const endStr = endDate.toISOString().split("T")[0];
      const res = await authorizedFetch(
        `${API_URL}/projects/${selectedProject.id}/reports?startDate=${startStr}&endDate=${endStr}&generateAi=true&targetKpiHours=${targetKpiHours}`
      );
      if (res.ok) {
        const data = await res.json();
        setAiSummaryText(data.aiSummary);
      }
    } catch (err) {
      console.error("Error fetching AI report:", err);
    } finally {
      setAiLoading(false);
    }
  };

  const renderAiMarkdown = (text: string) => {
    if (!text) return null;
    const lines = text.split("\n");
    return (
      <div className="space-y-4 text-xs leading-relaxed text-slate-700">
        {lines.map((line, idx) => {
          if (line.startsWith("### 1. Progress Analysis") || line.toLowerCase().includes("phân tích tiến độ")) {
            return (
              <div key={idx} className="pt-3 pb-1 border-b border-slate-200 font-bold text-slate-900 text-sm">
                1. Progress Analysis (Phân tích tiến độ tháng)
              </div>
            );
          }
          if (line.startsWith("### 2. Performance Analysis") || line.toLowerCase().includes("phân tích hiệu suất")) {
            return (
              <div key={idx} className="pt-3 pb-1 border-b border-slate-200 font-bold text-slate-900 text-sm">
                2. Performance Analysis (Phân tích hiệu suất & Đánh giá KPI)
              </div>
            );
          }
          if (line.startsWith("### 3. Risk Analysis") || line.toLowerCase().includes("phân tích rủi ro")) {
            return (
              <div key={idx} className="pt-3 pb-1 border-b border-slate-200 font-bold text-slate-900 text-sm">
                3. Risk Analysis (Phân tích rủi ro)
              </div>
            );
          }
          if (line.startsWith("### 4. Root Cause Analysis") || line.toLowerCase().includes("phân tích nguyên nhân")) {
            return (
              <div key={idx} className="pt-3 pb-1 border-b border-slate-200 font-bold text-slate-900 text-sm">
                4. Root Cause Analysis (Phân tích nguyên nhân gốc rễ)
              </div>
            );
          }
          if (line.startsWith("### 5. Recommendation") || line.toLowerCase().includes("đề xuất")) {
            return (
              <div key={idx} className="pt-3 pb-1 border-b border-slate-200 font-bold text-slate-900 text-sm">
                5. Recommendation (Đề xuất chiến lược từ AI)
              </div>
            );
          }
          if (line.startsWith("### 6. Monthly AI Summary") || line.startsWith("### 6. Weekly AI Summary") || line.toLowerCase().includes("tóm tắt báo cáo")) {
            return (
              <div key={idx} className="pt-3 pb-1 border-b border-slate-200 font-bold text-slate-900 text-sm">
                6. Monthly AI Summary (Tóm tắt Báo cáo Tháng)
              </div>
            );
          }
          if (line.startsWith("### ")) {
            return (
              <h3 key={idx} className="font-bold text-xs text-slate-900 mt-3 mb-1 border-b border-slate-100 pb-1">
                {line.replace("### ", "")}
              </h3>
            );
          }
          if (line.startsWith("- ")) {
            const content = line.replace("- ", "");
            const isBold = content.startsWith("**");
            return (
              <div key={idx} className="flex items-start gap-2 ml-1 my-1">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 flex-shrink-0" />
                <span className={isBold ? "font-semibold text-slate-800" : "text-slate-700"}>{content}</span>
              </div>
            );
          }
          if (line.trim() === "") return <div key={idx} className="h-0.5" />;
          return <p key={idx} className="text-slate-700">{line}</p>;
        })}
      </div>
    );
  };

  const fetchReportData = async () => {
    setLoading(true);
    setError(null);
    try {
      const startStr = startDate.toISOString().split("T")[0];
      const endStr = endDate.toISOString().split("T")[0];
      const res = await authorizedFetch(
        `${API_URL}/projects/${selectedProject.id}/reports?startDate=${startStr}&endDate=${endStr}&targetKpiHours=${targetKpiHours}`
      );
      if (res.ok) {
        const data = await res.json();
        setReportData(data);
      } else {
        const errData = await res.json();
        setError(errData.error || "Không thể tải dữ liệu báo cáo");
      }
    } catch (err: any) {
      console.error(err);
      setError("Lỗi kết nối khi tải báo cáo.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedProject?.id) {
      void fetchReportData();
    }
  }, [selectedProject?.id, startDate, endDate, targetKpiHours]);

  const handleRangeSelect = (start: Date, end: Date) => {
    setStartDate(start);
    setEndDate(end);
    setShowCalendar(false);
  };

  const formatDateRangeLabel = () => {
    const sStr = startDate.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
    const eStr = endDate.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
    if (sStr === eStr) {
      return `Ngày ${sStr}`;
    }
    return `${sStr} — ${eStr}`;
  };

  const summary = reportData?.summary || {
    completedCount: 0,
    inProgressCount: 0,
    plannedCount: 0,
    totalHoursLogged: 0,
    totalStoryPointsDone: 0,
  };

  const memberPerformance = reportData?.memberPerformance || [];
  const statusDistribution = reportData?.statusDistribution || [];
  const riskItems = reportData?.riskItems || [];
  const burndownData = reportData?.burndownData || [];

  const activeStatusDistribution = statusDistribution.filter((item: any) => item.count > 0);
  const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#64748b"];

  const formatYAxisNumber = (val: number) => {
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `${(val / 1_000).toFixed(0)}k`;
    return `${val}`;
  };

  const kpiRate = targetKpiHours > 0 ? Math.round((summary.totalHoursLogged / targetKpiHours) * 100) : 0;

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto text-slate-800 font-sans">
      {/* 1. Header & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-700 text-[22px]">bar_chart</span>
              Báo cáo & Phân tích Tiến độ
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded bg-slate-100 text-slate-700 border border-slate-200">
              {selectedProject.name}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Tổng hợp công việc, đo lường hiệu suất làm việc & trực quan hóa tiến độ dự án.
          </p>
        </div>

        {/* Unified Control Bar */}
        <div className="flex items-center gap-2">
          {/* Target KPI Setup Button */}
          <button
            onClick={() => {
              setTempKpiInput(String(targetKpiHours));
              setShowKpiModal(true);
            }}
            title="Thiết lập Target KPI Giờ làm việc"
            className="bg-white border border-slate-200 hover:border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-slate-500 text-[16px]">settings</span>
            <span>KPI: {targetKpiHours}h</span>
          </button>

          {/* Calendar Range Picker */}
          <div className="relative">
            <button
              onClick={() => setShowCalendar(!showCalendar)}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 flex items-center gap-2 shadow-2xs transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-slate-500 text-[16px]">calendar_today</span>
              <span>{formatDateRangeLabel()}</span>
              <span className="material-symbols-outlined text-slate-400 text-[16px]">arrow_drop_down</span>
            </button>

            {showCalendar && (
              <div className="absolute right-0 top-10 z-30 shadow-xl rounded-xl">
                <MiniCalendar
                  startDate={startDate}
                  endDate={endDate}
                  onRangeSelect={handleRangeSelect}
                />
              </div>
            )}
          </div>

          {/* Run AI Analysis Button */}
          <button
            onClick={handleRunAiAnalysis}
            disabled={aiLoading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3.5 py-2 text-xs font-semibold shadow-2xs transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
          >
            {aiLoading ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Đang phân tích...</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                <span>Phân tích với AI</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Expandable AI Analysis Report Panel */}
      {showAiSection && (
        <div className="border-t-2 border-t-indigo-600 border-x border-b border-slate-200/80 bg-white rounded-xl p-5 space-y-4 shadow-2xs animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Báo cáo Phân tích AI (Báo cáo Tháng)
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Phân tích 6 chiều: Tiến độ, Hiệu suất & KPI, Rủi ro, Nguyên nhân gốc rễ và Đề xuất chiến lược.
              </p>
            </div>

            <button
              onClick={() => setShowAiSection(false)}
              className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded text-xs font-medium transition-all cursor-pointer"
            >
              Đóng Báo cáo
            </button>
          </div>

          <div>
            {aiLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2">
                <span className="w-7 h-7 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                <p className="text-xs text-indigo-700 font-medium">
                  Trợ lý AI đang tổng hợp số liệu và phân tích dữ liệu...
                </p>
              </div>
            ) : aiSummaryText ? (
              renderAiMarkdown(aiSummaryText)
            ) : (
              <p className="text-xs text-slate-400 italic text-center py-6">
                Vui lòng bấm "Phân tích với AI" để xuất báo cáo.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 3. Top Summary Single Flat Stats Bar */}
      <div className="border border-slate-200/80 rounded-xl bg-white p-4 shadow-2xs grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 gap-y-3 sm:gap-y-0">
        {/* Completed */}
        <div className="px-3 first:pl-0">
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Hoàn thành
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900">{summary.completedCount}</span>
            <span className="text-xs text-slate-400">task</span>
          </div>
        </div>

        {/* In Progress */}
        <div className="px-3">
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            Đang thực hiện
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900">{summary.inProgressCount}</span>
            <span className="text-xs text-slate-400">task</span>
          </div>
        </div>

        {/* Logged Hours vs KPI Target */}
        <div className="px-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Giờ làm việc (KPI)
            </p>
            <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
              kpiRate >= 100 ? "bg-emerald-50 text-emerald-700" : kpiRate >= 70 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"
            }`}>
              {kpiRate}% KPI
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-2xl font-bold text-slate-900">{summary.totalHoursLogged}h</span>
            <span className="text-xs text-slate-400">/ {targetKpiHours}h</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
            <div
              className={`h-full transition-all ${
                kpiRate >= 100 ? "bg-emerald-500" : kpiRate >= 70 ? "bg-amber-500" : "bg-rose-500"
              }`}
              style={{ width: `${Math.min(100, kpiRate)}%` }}
            />
          </div>
        </div>

        {/* Story Points */}
        <div className="px-3">
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-purple-500" />
            Story Points
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900">{summary.totalStoryPointsDone}</span>
            <span className="text-xs text-slate-400">pts</span>
          </div>
        </div>

        {/* Risks */}
        <div className="px-3 last:pr-0">
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${riskItems.length > 0 ? "bg-rose-500" : "bg-slate-300"}`} />
            Điểm nghẽn / Rủi ro
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className={`text-2xl font-bold ${riskItems.length > 0 ? "text-rose-600" : "text-slate-900"}`}>{riskItems.length}</span>
            <span className="text-xs text-slate-400">vấn đề</span>
          </div>
        </div>
      </div>

      {/* 4. Navigation Tabs */}
      <div className="flex border-b border-slate-200/80 gap-6 text-xs font-semibold">
        <button
          onClick={() => setActiveTab("summary")}
          className={`pb-2.5 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === "summary"
              ? "border-b-2 border-slate-900 text-slate-900 font-bold"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">list_alt</span>
          <span>Tổng hợp Tuần / Tháng</span>
        </button>

        <button
          onClick={() => setActiveTab("performance")}
          className={`pb-2.5 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === "performance"
              ? "border-b-2 border-slate-900 text-slate-900 font-bold"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">group</span>
          <span>Hiệu suất Thành viên</span>
        </button>

        <button
          onClick={() => setActiveTab("charts")}
          className={`pb-2.5 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === "charts"
              ? "border-b-2 border-slate-900 text-slate-900 font-bold"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">analytics</span>
          <span>Biểu đồ & Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab("risks")}
          className={`pb-2.5 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === "risks"
              ? "border-b-2 border-slate-900 text-slate-900 font-bold"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">report_problem</span>
          <span>Điểm nghẽn & Rủi ro ({riskItems.length})</span>
        </button>
      </div>

      {/* 5. Tab Content */}
      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-2">
          <span className="w-7 h-7 border-2 border-slate-300 border-t-slate-800 rounded-full animate-spin" />
          <p className="text-xs text-slate-400">Đang tổng hợp dữ liệu báo cáo...</p>
        </div>
      ) : error ? (
        <div className="p-4 text-center text-xs text-rose-600 bg-rose-50 rounded-lg border border-rose-100">
          {error}
        </div>
      ) : (
        <>
          {/* TAB 1: Tổng hợp Tuần / Tháng */}
          {activeTab === "summary" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Completed Tasks Column */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Đã hoàn thành ({reportData?.completedThisWeek?.length || 0})
                  </h3>
                </div>
                <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
                  {reportData?.completedThisWeek?.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-6 text-center">Chưa có task hoàn thành trong đợt này</p>
                  ) : (
                    reportData?.completedThisWeek?.map((item: any) => (
                      <div
                        key={item.id}
                        onClick={() => handleIssueClick(item)}
                        className="p-3 bg-white border-l-2 border-l-emerald-500 border-y border-r border-slate-200/80 rounded-r-lg text-xs space-y-1 hover:border-slate-400 hover:shadow-2xs transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] text-slate-400 group-hover:text-indigo-600 font-semibold transition-colors">
                            {item.key}
                          </span>
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">Done</span>
                        </div>
                        <p className="font-medium text-slate-800 group-hover:text-indigo-600 leading-snug transition-colors">
                          {item.title}
                        </p>
                        <div className="text-[10px] text-slate-400 pt-1">
                          {item.assigneeName}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* In Progress Tasks Column */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    Đang thực hiện ({reportData?.inProgress?.length || 0})
                  </h3>
                </div>
                <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
                  {reportData?.inProgress?.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-6 text-center">Không có task đang làm</p>
                  ) : (
                    reportData?.inProgress?.map((item: any) => (
                      <div
                        key={item.id}
                        onClick={() => handleIssueClick(item)}
                        className="p-3 bg-white border-l-2 border-l-blue-500 border-y border-r border-slate-200/80 rounded-r-lg text-xs space-y-1 hover:border-slate-400 hover:shadow-2xs transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] text-slate-400 group-hover:text-indigo-600 font-semibold transition-colors">
                            {item.key}
                          </span>
                          <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded">In Progress</span>
                        </div>
                        <p className="font-medium text-slate-800 group-hover:text-indigo-600 leading-snug transition-colors">
                          {item.title}
                        </p>
                        <div className="text-[10px] text-slate-400 pt-1">
                          {item.assigneeName}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Planned Next Tasks Column */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-slate-400" />
                    Kế hoạch tiếp theo ({reportData?.plannedNext?.length || 0})
                  </h3>
                </div>
                <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
                  {reportData?.plannedNext?.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-6 text-center">Chưa có kế hoạch mới</p>
                  ) : (
                    reportData?.plannedNext?.map((item: any) => (
                      <div
                        key={item.id}
                        onClick={() => handleIssueClick(item)}
                        className="p-3 bg-white border-l-2 border-l-slate-300 border-y border-r border-slate-200/80 rounded-r-lg text-xs space-y-1 hover:border-slate-400 hover:shadow-2xs transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] text-slate-400 group-hover:text-indigo-600 font-semibold transition-colors">
                            {item.key}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded">To Do</span>
                        </div>
                        <p className="font-medium text-slate-800 group-hover:text-indigo-600 leading-snug transition-colors">
                          {item.title}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Hiệu suất Thành viên */}
          {activeTab === "performance" && (
            <div className="border border-slate-200/80 rounded-xl bg-white overflow-hidden shadow-2xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Thành viên</th>
                    <th className="py-3 px-4">Vai trò</th>
                    <th className="py-3 px-4">Task hoàn thành</th>
                    <th className="py-3 px-4">Story Points</th>
                    <th className="py-3 px-4">Giờ đã log</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {memberPerformance.map((m: any) => (
                    <tr key={m.userId} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-medium text-slate-800 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center font-bold text-xs">
                          {m.fullName?.charAt(0) || "U"}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{m.fullName}</p>
                          <p className="text-[10px] text-slate-400">{m.email}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-bold rounded uppercase">
                          {m.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {m.tasksCompleted} tasks
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {m.storyPointsCompleted} pts
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {m.hoursLogged} hrs
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: Biểu đồ & Analytics */}
          {activeTab === "charts" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Burndown Chart */}
              <div className="border border-slate-200/80 rounded-xl bg-white p-4 space-y-3 shadow-2xs">
                <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-slate-600 text-[18px]">show_chart</span>
                  Biểu đồ Burndown (Ideal vs Actual Effort)
                </h3>
                <div className="h-64 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={burndownData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} tickFormatter={formatYAxisNumber} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: "11px" }} />
                      <Area type="monotone" dataKey="ideal" name="Ideal (Lý thuyết)" stroke="#94a3b8" fill="#e2e8f0" />
                      <Area type="monotone" dataKey="actual" name="Actual (Thực tế)" stroke="#2563eb" fill="#3b82f630" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Status Distribution Pie Chart */}
              <div className="border border-slate-200/80 rounded-xl bg-white p-4 space-y-3 shadow-2xs">
                <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-slate-600 text-[18px]">pie_chart</span>
                  Phân bố Trạng thái Công việc
                </h3>
                <div className="h-64 w-full pt-2">
                  {activeStatusDistribution.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-slate-400 italic">
                      Chưa có công việc nào trong khoảng thời gian này
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={activeStatusDistribution}
                          cx="50%"
                          cy="45%"
                          innerRadius={50}
                          outerRadius={75}
                          paddingAngle={4}
                          dataKey="count"
                          nameKey="statusName"
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {activeStatusDistribution.map((_: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Performance Bar Chart */}
              <div className="border border-slate-200/80 rounded-xl bg-white p-4 space-y-3 shadow-2xs lg:col-span-2">
                <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-slate-600 text-[18px]">equalizer</span>
                  So sánh Giờ log & Points theo Thành viên
                </h3>
                <div className="h-64 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={memberPerformance}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="fullName" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 10 }} tickFormatter={formatYAxisNumber} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: "11px" }} />
                      <Bar dataKey="tasksCompleted" name="Task xong" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="storyPointsCompleted" name="Story Points" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="hoursLogged" name="Số giờ Logged" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Điểm nghẽn & Rủi ro */}
          {activeTab === "risks" && (
            <div className="border border-slate-200/80 rounded-xl bg-white p-4 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <span className="material-symbols-outlined text-slate-600 text-[18px]">warning</span>
                  Các vấn đề đe dọa tiến độ dự án ({riskItems.length})
                </h3>
              </div>

              {riskItems.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <span className="material-symbols-outlined text-3xl text-emerald-500">check_circle</span>
                  <p className="text-xs font-bold text-slate-700">Dự án không có điểm nghẽn hay rủi ro trễ hạn!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {riskItems.map((risk: any) => (
                    <div
                      key={risk.id}
                      onClick={() => handleIssueClick(risk)}
                      className="p-3 rounded-lg border border-rose-200 bg-rose-50/30 space-y-2 hover:border-rose-400 hover:shadow-2xs transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-rose-600 group-hover:underline">{risk.key}</span>
                        {risk.isOverdue && (
                          <span className="px-2 py-0.5 bg-rose-600 text-white text-[10px] font-bold rounded">Overdue</span>
                        )}
                        {risk.isBlocked && !risk.isOverdue && (
                          <span className="px-2 py-0.5 bg-amber-600 text-white text-[10px] font-bold rounded">Blocked</span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{risk.title}</p>
                      <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-rose-100">
                        <span>Phân công: {risk.assigneeName}</span>
                        <span>Trạng thái: {risk.statusName}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* 6. Modal Set Target KPI Giờ làm việc */}
      {showKpiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-2xs">
          <div className="bg-white rounded-xl p-5 w-full max-w-sm border border-slate-200 shadow-xl space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-slate-700 text-[18px]">settings</span>
                Thiết lập Target KPI Giờ làm việc
              </h3>
              <button
                onClick={() => setShowKpiModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-600">
                Nhập số giờ mục tiêu (Target KPI) trong kỳ báo cáo để hệ thống và AI đánh giá chính xác hiệu suất làm việc của đội ngũ.
              </p>
              
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mục tiêu KPI (Giờ):</label>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={tempKpiInput}
                  onChange={(e) => setTempKpiInput(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold focus:outline-none focus:border-slate-800"
                  placeholder="Ví dụ: 160"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setTempKpiInput("160")}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-semibold cursor-pointer"
                >
                  Standard (160h)
                </button>
                <button
                  type="button"
                  onClick={() => setTempKpiInput("80")}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-semibold cursor-pointer"
                >
                  Half-month (80h)
                </button>
                <button
                  type="button"
                  onClick={() => setTempKpiInput("200")}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-semibold cursor-pointer"
                >
                  High (200h)
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowKpiModal(false)}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  const val = Number(tempKpiInput);
                  if (val > 0) {
                    setTargetKpiHours(val);
                    setShowKpiModal(false);
                  }
                }}
                className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Lưu KPI
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
