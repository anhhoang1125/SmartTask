export async function generateReportAiSummary(reportData: any): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY || "";

  const { summary, completedThisWeek, inProgress, plannedNext, memberPerformance, riskItems, targetKpiHours: inputTargetKpi } = reportData;

  const targetKpiHours = inputTargetKpi || 160;
  const totalItems = summary?.totalItems || 0;
  const completedCount = summary?.completedCount || 0;
  const inProgressCount = summary?.inProgressCount || 0;
  const plannedCount = summary?.plannedCount || 0;
  const overdueCount = riskItems?.filter((r: any) => r.isOverdue)?.length || 0;
  const blockedCount = riskItems?.filter((r: any) => r.isBlocked)?.length || 0;
  const completionRate = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;
  const totalHoursLogged = summary?.totalHoursLogged || 0;
  const kpiHoursRate = targetKpiHours > 0 ? Math.round((totalHoursLogged / targetKpiHours) * 100) : 0;

  const prompt = `
Bạn là Chuyên gia Tư vấn Quản trị Dự án Agile (Agile Coach & Senior AI Project Analyst). 
Hãy đọc toàn bộ dữ liệu chi tiết của dự án dưới đây và lập một BÁO CÁO PHÂN TÍCH THÁNG (MONTHLY AI REPORT) cực kỳ chi tiết, súc tích và chuyên nghiệp theo đúng 6 mục yêu cầu dưới đây.

LƯU Ý QUAN TRỌNG:
1. KHÔNG SỬ DỤNG BẤT KỲ ICON HOẶC EMOJI NÀO TRONG BÁO CÁO.
2. Trình bày bằng Tiếng Việt với chuẩn văn phong quản trị dự án cao cấp (Executive Project Report).
3. Đánh giá chuyên sâu về tiến độ toàn tháng, hiệu suất từng thành viên so với **KPI GIỜ LÀM VIỆC TARGET (${targetKpiHours}h/tháng)**, rủi ro, nguyên nhân gốc rễ và đề xuất hành động.

---
DỮ LIỆU ĐẦU VÀO TRONG THÁNG:
- Tổng số công việc (Tasks/Issues): ${totalItems}
- Số công việc đã hoàn thành: ${completedCount} task (Tỷ lệ hoàn thành: ${completionRate}%)
- Số công việc đang thực hiện (In Progress): ${inProgressCount} task
- Số công việc kế hoạch (To Do): ${plannedCount} task
- Số task bị trễ hạn (Overdue): ${overdueCount} task
- Số task bị tắc nghẽn (Blocked): ${blockedCount} task
- Target KPI Giờ làm việc (Mục tiêu thiết lập): ${targetKpiHours} giờ/tháng
- Tổng số giờ làm việc thực tế ghi nhận (Time Logs): ${totalHoursLogged} giờ (Đạt ${kpiHoursRate}% so với Target KPI)
- Tổng Story Points đạt được: ${summary?.totalStoryPointsDone || 0} points

Danh sách công việc đã hoàn thành trong tháng:
${
  completedThisWeek?.length
    ? completedThisWeek.map((i: any) => `- [${i.key}] ${i.title} (Người thực hiện: ${i.assigneeName})`).join("\n")
    : "- Chưa ghi nhận công việc hoàn thành trong đợt này"
}

Danh sách công việc đang thực hiện:
${
  inProgress?.length
    ? inProgress.map((i: any) => `- [${i.key}] ${i.title} (Người thực hiện: ${i.assigneeName}, Tiến độ: ${i.progress || 0}%)`).join("\n")
    : "- Không có task đang thực hiện"
}

Danh sách công việc gặp rủi ro / trễ hạn / tắc nghẽn:
${
  riskItems?.length
    ? riskItems.map((r: any) => `- [${r.key}] ${r.title} (Người phụ trách: ${r.assigneeName}, Trạng thái: ${r.statusName}, Trễ hạn: ${r.isOverdue ? 'CÓ' : 'KHÔNG'}, Blocked: ${r.isBlocked ? 'CÓ' : 'KHÔNG'})`).join("\n")
    : "- Không ghi nhận rủi ro tắc nghẽn nghiêm trọng"
}

Hiệu suất & Workload của từng nhân sự trong tháng (So sánh với Target KPI Giờ làm việc):
${
  memberPerformance?.length
    ? memberPerformance.map((m: any) => `- ${m.fullName} (${m.role}): Hoàn thành ${m.tasksCompleted} tasks, ${m.storyPointsCompleted} points, Logged ${m.hoursLogged}h`).join("\n")
    : "- Chưa có dữ liệu nhân sự"
}

---
YÊU CẦU ĐẦU RA (Trình bày đúng cấu trúc Markdown 6 phần, KHÔNG ICON/EMOJI):

### 1. Progress Analysis (Phân tích tiến độ tháng)
- Tỷ lệ hoàn thành dự án/Sprint tháng: [Số % cụ thể và đánh giá tiến độ so với mốc thời gian tháng]
- Chi tiết trạng thái: [Phân tích chi tiết ${completedCount} task đã xong, ${inProgressCount} task đang làm, ${overdueCount} task quá hạn]
- Tiến độ so với kế hoạch tháng: [Nhận xét mức độ bám sát kế hoạch tổng thể của tháng]

### 2. Performance Analysis (Phân tích hiệu suất & Đánh giá KPI)
- Đánh giá KPI Giờ làm việc: [Tổng số giờ làm ${totalHoursLogged}h / Target ${targetKpiHours}h (${kpiHoursRate}% KPI). Nhận xét xem team Đạt/Vượt hay Chưa Đạt Target KPI đề ra]
- Năng suất nhân sự: [Đánh giá chi tiết đóng góp của từng thành viên dựa trên task hoàn thành, Story Points và số giờ log thực tế so với định mức]
- Tỷ lệ hoàn thành công việc & Workload: [Chỉ ra sự cân đối tải công việc giữa các thành viên, phát hiện nhân sự có dấu hiệu làm thiếu giờ hoặc quá tải]

### 3. Risk Analysis (Phân tích rủi ro)
- Công việc quá hạn & Bị tắc nghẽn: [Chỉ ra các task bị tồn đọng kéo dài]
- Nguy cơ trễ mốc phát hành tháng: [Đánh giá khả năng hoàn thành kế hoạch tháng]
- Module/Chức năng trọng điểm gặp sự cố: [Xác định phân hệ đang phát sinh nhiều vấn đề nhất]

### 4. Root Cause Analysis (Phân tích nguyên nhân gốc rễ)
- Phân tích sâu các nguyên nhân gây ra sự chậm trễ hoặc thiếu hụt giờ KPI (ví dụ: Thay đổi yêu cầu requirement từ khách hàng/PM, Thiếu hụt nhân lực chuyên môn, Khâu QA/Testing kéo dài, hoặc Sự nghẽn giao tiếp giữa các nhóm).

### 5. Recommendation (Đề xuất chiến lược từ AI)
- Ưu tiên công việc: [Chỉ rõ danh sách các task phải dứt điểm ngay lập tức trong đợt tới]
- Điều chỉnh Target KPI & Workload: [Gợi ý phân bổ giờ làm việc và giao việc phù hợp cho từng thành viên]
- Tối ưu quy trình làm việc: [Khuyên chia nhỏ task lớn, chuẩn hóa khâu review/test]
- Điều chỉnh mốc thời gian kế hoạch: [Đề xuất lộ trình điều chỉnh tiến độ nếu cần]

### 6. Monthly AI Summary (Tóm tắt Báo cáo Tháng)
- Tóm tắt tổng quan 3-4 câu súc tích nhất về kết quả đạt được, mức độ hoàn thành KPI giờ làm việc (${kpiHoursRate}%), thách thức chính và định hướng cốt lõi cho tháng tiếp theo dành cho cấp quản lý.
`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
    });

    if (!response.ok) {
      // Fallback try gemini-1.5-flash
      const fallbackUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const fallbackRes = await fetch(fallbackUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      });

      if (fallbackRes.ok) {
        const fallbackData = await fallbackRes.json();
        return (
          fallbackData.candidates?.[0]?.content?.parts?.[0]?.text ||
          generateStaticSummary(reportData, targetKpiHours)
        );
      }

      console.error("Gemini API call failed:", await response.text());
      return generateStaticSummary(reportData, targetKpiHours);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return text || generateStaticSummary(reportData, targetKpiHours);
  } catch (error) {
    console.error("Error generating AI summary with Gemini:", error);
    return generateStaticSummary(reportData, targetKpiHours);
  }
}

function generateStaticSummary(reportData: any, targetKpiHours: number = 160): string {
  const { summary, riskItems, memberPerformance } = reportData;
  const total = summary?.totalItems || 0;
  const done = summary?.completedCount || 0;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const hours = summary?.totalHoursLogged || 0;
  const kpiPct = targetKpiHours > 0 ? Math.round((hours / targetKpiHours) * 100) : 0;

  return `
### 1. Progress Analysis (Phân tích tiến độ tháng)
- Tỷ lệ hoàn thành dự án tháng: Đạt ${pct}% (${done}/${total} công việc đã hoàn thành).
- Chi tiết trạng thái: Đang thực hiện ${summary?.inProgressCount || 0} công việc, kế hoạch tiếp theo ${summary?.plannedCount || 0} công việc.
- Tiến độ so với kế hoạch tháng: Tiến độ đạt mức cơ bản, cần tập trung hoàn thành các hạng mục đang dở dang.

### 2. Performance Analysis (Phân tích hiệu suất & Đánh giá KPI)
- Đánh giá KPI Giờ làm việc: Đã log ${hours}h / Target ${targetKpiHours}h (${kpiPct}% KPI).
- Năng suất nhân sự: Tổng số ${hours} giờ làm việc đã được ghi nhận trong tháng.
- Tỷ lệ hoàn thành công việc: Đã tích lũy ${summary?.totalStoryPointsDone || 0} Story Points.
- Phân bổ Workload: Có sự tham gia của ${memberPerformance?.length || 0} nhân sự.

### 3. Risk Analysis (Phân tích rủi ro)
- Công việc quá hạn & Bị tắc nghẽn: Ghi nhận ${riskItems?.length || 0} vấn đề cần theo dõi.
- Nguy cơ trễ mốc phát hành tháng: Cần tập trung giải quyết các task bị đọng.

### 4. Root Cause Analysis (Phân tích nguyên nhân gốc rễ)
- Nguyên nhân chính: Yêu cầu tính năng mở rộng hoặc thời gian kiểm thử review bị kéo dài ở một số module.

### 5. Recommendation (Đề xuất chiến lược từ AI)
- Ưu tiên công việc: Dứt điểm các task thuộc hạng mục ưu tiên cao và tháo gỡ điểm nghẽn.
- Phân bổ nhân sự: San sẻ tải công việc hợp lý giữa các thành viên để đảm bảo đạt mốc KPI.

### 6. Monthly AI Summary (Tóm tắt Báo cáo Tháng)
Trong tháng qua, dự án đã hoàn thành ${done} công việc, đạt tỷ lệ ${pct}% khối lượng. Đội ngũ đã ghi nhận ${hours} giờ làm việc (${kpiPct}% Target KPI). Cần đẩy nhanh việc tháo gỡ điểm nghẽn để đảm bảo mốc phát hành tiếp theo.
  `;
}
