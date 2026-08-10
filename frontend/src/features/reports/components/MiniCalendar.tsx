import React, { useState } from "react";

interface MiniCalendarProps {
  startDate: Date;
  endDate: Date;
  onRangeSelect: (start: Date, end: Date) => void;
}

type SelectionMode = "day" | "week" | "month" | "custom";

export const MiniCalendar: React.FC<MiniCalendarProps> = ({
  startDate,
  endDate,
  onRangeSelect,
}) => {
  const [mode, setMode] = useState<SelectionMode>("week");
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date(startDate));

  // State for Custom Date Input
  const [customStart, setCustomStart] = useState<string>(
    startDate.toISOString().split("T")[0]
  );
  const [customEnd, setCustomEnd] = useState<string>(
    endDate.toISOString().split("T")[0]
  );

  const getWeekRange = (date: Date): { start: Date; end: Date } => {
    const day = date.getDay();
    const diffToMonday = date.getDate() - day + (day === 0 ? -6 : 1);
    const start = new Date(date);
    start.setDate(diffToMonday);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return { start, end };
  };

  const getDayRange = (date: Date): { start: Date; end: Date } => {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  };

  const getMonthRange = (date: Date): { start: Date; end: Date } => {
    const start = new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0);
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
    return { start, end };
  };

  const handlePrevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    );
  };

  const handleDayClick = (dayDate: Date) => {
    if (mode === "day") {
      const { start, end } = getDayRange(dayDate);
      onRangeSelect(start, end);
    } else if (mode === "week") {
      const { start, end } = getWeekRange(dayDate);
      onRangeSelect(start, end);
    } else if (mode === "month") {
      const { start, end } = getMonthRange(dayDate);
      onRangeSelect(start, end);
    }
  };

  const handleApplyCustom = () => {
    if (!customStart || !customEnd) return;
    const s = new Date(customStart);
    s.setHours(0, 0, 0, 0);
    const e = new Date(customEnd);
    e.setHours(23, 59, 59, 999);
    onRangeSelect(s, e);
  };

  const handleQuickSelectToday = () => {
    const today = new Date();
    const { start, end } = getDayRange(today);
    setCurrentMonth(today);
    setMode("day");
    onRangeSelect(start, end);
  };

  const handleQuickSelectThisWeek = () => {
    const today = new Date();
    const { start, end } = getWeekRange(today);
    setCurrentMonth(today);
    setMode("week");
    onRangeSelect(start, end);
  };

  const handleQuickSelectThisMonth = () => {
    const today = new Date();
    const { start, end } = getMonthRange(today);
    setCurrentMonth(today);
    setMode("month");
    onRangeSelect(start, end);
  };

  // Calendar Grid Generation
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const startingDayOfWeek = (firstDayOfMonth.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days: (Date | null)[] = [];
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(new Date(year, month, d));
  }

  const isSelected = (d: Date | null) => {
    if (!d) return false;
    const time = d.getTime();
    const startDay = new Date(startDate);
    startDay.setHours(0, 0, 0, 0);
    const endDay = new Date(endDate);
    endDay.setHours(23, 59, 59, 999);
    return time >= startDay.getTime() && time <= endDay.getTime();
  };

  const isToday = (d: Date | null) => {
    if (!d) return false;
    const today = new Date();
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };

  const monthNames = [
    "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6",
    "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"
  ];

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 shadow-lg space-y-3 w-72 text-slate-800">
      {/* Mode Selector Tabs */}
      <div className="flex bg-slate-100 p-1 rounded-lg text-[11px] font-bold">
        <button
          onClick={() => setMode("day")}
          className={`flex-1 py-1 rounded text-center transition-all cursor-pointer ${
            mode === "day" ? "bg-white text-primary shadow-2xs font-bold" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Theo Ngày
        </button>
        <button
          onClick={() => setMode("week")}
          className={`flex-1 py-1 rounded text-center transition-all cursor-pointer ${
            mode === "week" ? "bg-white text-primary shadow-2xs font-bold" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Theo Tuần
        </button>
        <button
          onClick={() => setMode("month")}
          className={`flex-1 py-1 rounded text-center transition-all cursor-pointer ${
            mode === "month" ? "bg-white text-primary shadow-2xs font-bold" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Theo Tháng
        </button>
        <button
          onClick={() => setMode("custom")}
          className={`flex-1 py-1 rounded text-center transition-all cursor-pointer ${
            mode === "custom" ? "bg-white text-primary shadow-2xs font-bold" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Tùy chọn
        </button>
      </div>

      {mode !== "custom" ? (
        <>
          {/* Header */}
          <div className="flex items-center justify-between px-1">
            <h4 className="text-xs font-bold text-slate-900">
              {monthNames[month]} {year}
            </h4>
            <div className="flex items-center gap-0.5">
              <button
                onClick={handlePrevMonth}
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors"
                title="Tháng trước"
              >
                <span className="material-symbols-outlined text-[16px]">chevron_left</span>
              </button>
              <button
                onClick={handleNextMonth}
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors"
                title="Tháng sau"
              >
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>
            </div>
          </div>

          {/* Week Day Labels */}
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 uppercase">
            <span>T2</span>
            <span>T3</span>
            <span>T4</span>
            <span>T5</span>
            <span>T6</span>
            <span>T7</span>
            <span>CN</span>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {days.map((dayDate, idx) => {
              if (!dayDate) {
                return <div key={`empty-${idx}`} className="h-6" />;
              }

              const selected = isSelected(dayDate);
              const today = isToday(dayDate);

              return (
                <button
                  key={dayDate.toISOString()}
                  onClick={() => handleDayClick(dayDate)}
                  className={`h-6.5 w-full rounded flex items-center justify-center font-semibold text-[11px] transition-all cursor-pointer ${
                    selected
                      ? "bg-primary text-white font-bold shadow-2xs"
                      : today
                      ? "border border-primary text-primary font-bold hover:bg-primary/10"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {dayDate.getDate()}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        /* Custom Date Picker Inputs */
        <div className="space-y-3 py-1 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              Từ ngày (Start Date)
            </label>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              Đến ngày (End Date)
            </label>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-primary"
            />
          </div>
          <button
            onClick={handleApplyCustom}
            className="w-full py-1.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary-hover transition-all cursor-pointer shadow-2xs"
          >
            Áp dụng khoảng ngày
          </button>
        </div>
      )}

      {/* Preset Quick Actions */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
        <button
          onClick={handleQuickSelectToday}
          className="text-primary hover:underline font-bold"
        >
          Hôm nay
        </button>
        <button
          onClick={handleQuickSelectThisWeek}
          className="text-slate-600 hover:text-slate-900 font-semibold"
        >
          Tuần này
        </button>
        <button
          onClick={handleQuickSelectThisMonth}
          className="text-slate-600 hover:text-slate-900 font-semibold"
        >
          Tháng này
        </button>
      </div>
    </div>
  );
};
