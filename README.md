# SmartTask — Enterprise Agile Project Management Platform

SmartTask là hệ thống quản trị dự án Agile dành cho doanh nghiệp và đội ngũ phát triển phần mềm. Hệ thống tích hợp quản lý dự án theo mô hình Agile/Scrum & Kanban, phân quyền truy cập 5 vai trò (Role-Based Access Control - RBAC), quản lý bug, nhật ký thời gian (Time Tracking) và trợ lý phân tích dữ liệu tích hợp Google Gemini AI.

---

## Chức Năng Cốt Lõi

### 1. Phân Quyền 5 Vai Trò Enterprise (RBAC)
Hệ thống áp dụng mô hình phân quyền dựa trên vai trò (Role-Based Access Control) giúp tối ưu bảo mật và quy trình vận hành:
- **Owner / Admin**: Quản trị toàn bộ cài đặt dự án, cấu hình quy trình Workflow, phân quyền và quản lý thành viên.
- **Project Manager (PM)**: Lập kế hoạch dự án, quản lý Sprint, Release, Epics, User Stories và điều phối nguồn lực.
- **Developer**: Tiếp nhận và xử lý Task, cập nhật tiến độ lập trình và ghi nhận thời gian làm việc (Time Log).
- **Tester (QA)**: Quản lý vòng đời của Bug, thực hiện kiểm thử và phê duyệt trạng thái lỗi sản phẩm.
- **Viewer**: Quyền chỉ xem (Read-only), đảm bảo an toàn thông tin đối với các bên liên quan.

### 2. Quản Lý Tiến Độ Agile & Scrum
- **Kanban Board**: Hỗ trợ kéo thả trực quan, tích hợp các trạng thái công việc được cấu hình theo dự án.
- **Backlog & Sprint Planning**: Quản lý danh mục công việc, phân bổ User Story vào từng Sprint và theo dõi điểm quy đổi (Story Points).
- **Release Management**: Quản lý các phiên bản phát hành sản phẩm và tiến độ hoàn thành các gói tính năng.

### 3. Quản Lý Lỗi & Thời Gian Làm Việc
- Theo dõi vòng đời Lỗi sản phẩm (Open -> In Progress -> Resolved -> Closed/Reopened).
- Ghi nhận nhật ký thời gian làm việc (Time Log) chi tiết theo từng nhiệm vụ và mã lỗi.

### 4. Trợ Lý Phân Tích Dữ Liệu AI
- Phân tích dữ liệu vận hành tự động thông qua Google Gemini API, hỗ trợ dự báo rủi ro tiến độ và đưa ra đề xuất tối ưu năng suất làm việc.

---

## Kiến Trúc & Công Nghệ Sử Dụng

### Backend
- **Framework**: Next.js (App Router REST API)
- **Database ORM**: Prisma ORM v7
- **Database Engine**: PostgreSQL
- **Authentication**: JSON Web Token (JWT)

### Frontend
- **Framework**: React (Vite)
- **Styling**: Tailwind CSS
- **Design System**: AgileSphere Enterprise Suite

### Hạ Tầng Bổ Trợ
- **Containerization**: Docker Compose (PostgreSQL, Redis, MinIO)
- **AI Model**: Google Gemini API

---

## Cấu Trúc Thư Mục Dự Án

```text
SmartTask/
├── backend/                    # Mã nguồn Backend (Next.js REST API)
│   ├── prisma/                 # Prisma Schema & Database Seeds
│   ├── src/app/api/v1/         # RESTful API Endpoints
│   └── src/lib/                # Middleware, Roles, JWT & Gemini Client
├── frontend/                   # Mã nguồn Frontend (React + Vite)
│   ├── src/components/         # Giao diện dùng chung
│   ├── src/features/           # Các phân hệ nghiệp vụ (Issues, Sprints, Members, Reports...)
│   ├── src/hooks/              # Custom React Hooks (useProjectRole, useAuth...)
│   └── src/pages/              # Các trang giao diện chính
└── docker-compose.yml          # Cấu hình container dịch vụ
```

---

## Hướng Dẫn Khởi Chạy Hệ Thống

### 1. Khởi Tạo Cơ Sở Dữ Liệu
Chạy Docker Compose để tạo cơ sở dữ liệu PostgreSQL:
```bash
docker-compose up -d
```

### 2. Cài Đặt và Cấu Hình Backend
```bash
cd backend
npm install

# Tạo file biến môi trường từ template
cp .env.example .env

# Đồng bộ Schema và tạo dữ liệu mẫu
npx prisma db push
node prisma/seed.js

# Khởi chạy máy chủ Backend (Port 3000)
npm run dev
```

### 3. Cài Đặt và Khởi Chạy Frontend
```bash
cd ../frontend
npm install

# Khởi chạy ứng dụng Frontend (Port 5173)
npm run dev
```

Địa chỉ truy cập ứng dụng: **http://localhost:5173**

---

## Tài Khoản Thử Nghiệm (Test Accounts)

Mật khẩu mặc định cho tất cả các tài khoản thử nghiệm: `password123`

| Vai trò | Email Đăng Nhập |
| :--- | :--- |
| **Admin** | `admin@smarttask.test` |
| **Project Manager** | `pm@smarttask.test` |
| **Developer** | `dev@smarttask.test` |
| **Tester** | `tester@smarttask.test` |
| **Viewer** | `viewer@smarttask.test` |

---

## Giấy Phép (License)
Dự án được phát hành theo giấy phép [MIT License](LICENSE).
