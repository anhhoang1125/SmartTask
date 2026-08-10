import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticate } from "@/lib/auth-middleware";
import { generateReportAiSummary } from "@/lib/gemini";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await authenticate(req);
  if (!user) {
    return NextResponse.json(
      { error: "Chưa đăng nhập hoặc phiên làm việc đã hết hạn." },
      { status: 401 }
    );
  }

  const { id: projectId } = await params;
  const userId = user.id;

  try {
    // 1. Check project & membership
    const membership = await prisma.projectMember.findFirst({
      where: { projectId, userId },
    });

    if (!membership) {
      return NextResponse.json(
        { error: "Bạn không có quyền truy cập báo cáo dự án này." },
        { status: 403 }
      );
    }

    // 2. Parse Date Range (Default to current week)
    const { searchParams } = new URL(req.url);
    const now = new Date();
    
    let startDateParam = searchParams.get("startDate");
    let endDateParam = searchParams.get("endDate");
    const generateAi = searchParams.get("generateAi") === "true";
    const targetKpiHours = Number(searchParams.get("targetKpiHours")) || 160;

    let startDate: Date;
    let endDate: Date;

    if (startDateParam && endDateParam) {
      startDate = new Date(startDateParam);
      endDate = new Date(endDateParam);
      endDate.setHours(23, 59, 59, 999);
    } else {
      // Default: Current Month
      startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    // 3. Fetch Workflow States
    const states = await prisma.workflowState.findMany({
      where: { projectId },
      orderBy: { position: "asc" },
    });

    const doneStateIds = new Set(
      states.filter((s) => s.category === "DONE" || s.isTerminal).map((s) => s.id)
    );
    const inProgressStateIds = new Set(
      states.filter((s) => s.category === "IN_PROGRESS").map((s) => s.id)
    );
    const todoStateIds = new Set(
      states.filter((s) => s.category === "TODO" || !s.category).map((s) => s.id)
    );

    // 4. Fetch Tasks, Stories, Epics, Members & Time Logs
    const [tasks, stories, members, timeLogs] = await Promise.all([
      prisma.task.findMany({
        where: { projectId },
        include: {
          subtasks: true,
          assignee: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
          status: true,
        },
      }),
      prisma.userStory.findMany({
        where: { projectId },
        include: {
          status: true,
          assignee: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        },
      }),
      prisma.projectMember.findMany({
        where: { projectId },
        include: {
          user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        },
      }),
      prisma.timeLog.findMany({
        where: {
          projectId,
          loggedDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        },
      }),
    ]);

    // 5. Categorize Tasks & Issues
    const allWorkItems = [
      ...tasks.map((t) => ({ ...t, itemType: "task" })),
      ...stories.map((s) => ({ ...s, itemType: "story" })),
    ];

    const completedThisWeek = allWorkItems.filter((item) => {
      const isDone = doneStateIds.has(item.statusId);
      const updatedDate = new Date(item.updatedAt);
      return isDone && updatedDate >= startDate && updatedDate <= endDate;
    });

    const inProgress = allWorkItems.filter((item) => inProgressStateIds.has(item.statusId));
    const plannedNext = allWorkItems.filter((item) => todoStateIds.has(item.statusId));

    // 6. Member Performance Calculation
    const memberPerformanceMap = new Map<
      string,
      {
        userId: string;
        fullName: string;
        email: string;
        avatarUrl?: string | null;
        role: string;
        tasksCompleted: number;
        storyPointsCompleted: number;
        hoursLogged: number;
      }
    >();

    members.forEach((m) => {
      memberPerformanceMap.set(m.userId, {
        userId: m.userId,
        fullName: m.user.fullName,
        email: m.user.email,
        avatarUrl: m.user.avatarUrl,
        role: m.role,
        tasksCompleted: 0,
        storyPointsCompleted: 0,
        hoursLogged: 0,
      });
    });

    // Sum completed tasks & story points
    allWorkItems.forEach((item) => {
      if (doneStateIds.has(item.statusId) && item.assigneeId) {
        const perf = memberPerformanceMap.get(item.assigneeId);
        if (perf) {
          perf.tasksCompleted += 1;
          perf.storyPointsCompleted += (item as any).storyPoints || 0;
        }
      }
    });

    // Sum hours logged
    timeLogs.forEach((log) => {
      const perf = memberPerformanceMap.get(log.userId);
      if (perf) {
        perf.hoursLogged += Number(log.hours);
      }
    });

    const memberPerformance = Array.from(memberPerformanceMap.values());

    // 7. Status Distribution
    const statusDistributionMap = new Map<
      string,
      { statusId: string; statusName: string; color: string; category: string; count: number }
    >();

    states.forEach((st) => {
      statusDistributionMap.set(st.id, {
        statusId: st.id,
        statusName: st.name,
        color: st.color || "#3b82f6",
        category: st.category || "TODO",
        count: 0,
      });
    });

    allWorkItems.forEach((item) => {
      const stat = statusDistributionMap.get(item.statusId);
      if (stat) {
        stat.count += 1;
      }
    });

    const statusDistribution = Array.from(statusDistributionMap.values());

    // 8. Risks & Blockers Identification
    const currentDate = new Date();
    const riskItems: any[] = [];

    allWorkItems.forEach((item) => {
      const isDone = doneStateIds.has(item.statusId);
      const isBlocked = (item as any).priority === "critical" || item.status?.name?.toLowerCase().includes("block");
      const isOverdue = item.dueDate && new Date(item.dueDate) < currentDate && !isDone;

      if (!isDone && (isBlocked || isOverdue)) {
        riskItems.push({
          id: item.id,
          title: item.title,
          key: (item as any).taskKey || (item as any).storyKey || item.id.slice(0, 8),
          itemType: item.itemType,
          statusName: item.status?.name || "Open",
          assigneeName: item.assignee?.fullName || "Chưa phân công",
          priority: (item as any).priority || "normal",
          dueDate: item.dueDate,
          isOverdue,
          isBlocked,
        });
      }
    });

    // 9. Burndown Chart Data (Daily breakdown over the selected week)
    const burndownData: { date: string; ideal: number; actual: number }[] = [];
    const totalEst = allWorkItems.reduce(
      (acc, item) => acc + ((item as any).estimatedHours || (item as any).storyPoints || 1),
      0
    );

    const totalDays = Math.max(
      1,
      Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24))
    );
    const dailyIdealDrop = totalEst / totalDays;

    let currentActualRemaining = totalEst;

    for (let i = 0; i <= totalDays; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);

      // Deduct items finished up to day d
      const completedUpToDay = allWorkItems.filter((item) => {
        const isDone = doneStateIds.has(item.statusId);
        return isDone && new Date(item.updatedAt) <= d;
      });

      const completedEffort = completedUpToDay.reduce(
        (acc, item) => acc + ((item as any).estimatedHours || (item as any).storyPoints || 1),
        0
      );

      const actualRemaining = Math.max(0, totalEst - completedEffort);
      const idealRemaining = Math.max(0, Math.round((totalEst - dailyIdealDrop * i) * 10) / 10);

      burndownData.push({
        date: d.toLocaleDateString("vi-VN", { month: "2-digit", day: "2-digit" }),
        ideal: idealRemaining,
        actual: actualRemaining,
      });
    }

    // 10. Prepare Report Payload & Generate Gemini AI Summary
    const reportPayload = {
      dateRange: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      },
      summary: {
        totalItems: allWorkItems.length,
        completedCount: completedThisWeek.length,
        inProgressCount: inProgress.length,
        plannedCount: plannedNext.length,
        totalHoursLogged: timeLogs.reduce((acc, log) => acc + Number(log.hours), 0),
        totalStoryPointsDone: completedThisWeek.reduce(
          (acc, item) => acc + ((item as any).storyPoints || 0),
          0
        ),
      },
      completedThisWeek: completedThisWeek.map((item) => ({
        id: item.id,
        title: item.title,
        key: (item as any).taskKey || (item as any).storyKey || item.id.slice(0, 8),
        itemType: item.itemType,
        assigneeName: item.assignee?.fullName || "Chưa phân công",
        updatedAt: item.updatedAt,
      })),
      inProgress: inProgress.map((item) => ({
        id: item.id,
        title: item.title,
        key: (item as any).taskKey || (item as any).storyKey || item.id.slice(0, 8),
        itemType: item.itemType,
        assigneeName: item.assignee?.fullName || "Chưa phân công",
        progress: (item as any).progress || 0,
      })),
      plannedNext: plannedNext.map((item) => ({
        id: item.id,
        title: item.title,
        key: (item as any).taskKey || (item as any).storyKey || item.id.slice(0, 8),
        itemType: item.itemType,
        priority: (item as any).priority || "normal",
      })),
      memberPerformance,
      statusDistribution,
      riskItems,
      burndownData,
      targetKpiHours,
    };

    // Generate AI analysis conditionally when user explicitly clicks "Phân tích với AI"
    const aiSummary = generateAi ? await generateReportAiSummary(reportPayload) : null;

    return NextResponse.json({
      ...reportPayload,
      aiSummary,
    });
  } catch (error: any) {
    console.error("Error generating report:", error);
    return NextResponse.json(
      { error: "Lỗi hệ thống khi khởi tạo báo cáo." },
      { status: 500 }
    );
  }
}
