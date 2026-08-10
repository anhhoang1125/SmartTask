const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const pg = require('pg');

const connectionString = process.env.DATABASE_URL || "postgresql://postgres:hoanganh123@localhost:5433/smarttask?schema=public";
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const admin = await prisma.user.findFirst({ where: { username: 'admin' } });
  if (!admin) throw new Error("Admin user not found");

  let project = await prisma.project.findFirst({ orderBy: { createdAt: 'desc' } });
  if (!project) {
    project = await prisma.project.create({
      data: {
        key: 'TEST',
        name: 'Test Project',
        ownerId: admin.id,
      }
    });
  }

  let states = await prisma.workflowState.findMany({ where: { projectId: project.id } });
  if (states.length === 0) {
    await prisma.workflowState.createMany({
      data: [
        { projectId: project.id, name: 'To Do', category: 'TODO', position: 0, isInitial: true, color: '#64748b' },
        { projectId: project.id, name: 'In Progress', category: 'IN_PROGRESS', position: 1, color: '#3b82f6' },
        { projectId: project.id, name: 'Done', category: 'DONE', position: 2, isTerminal: true, color: '#22c55e' }
      ]
    });
    states = await prisma.workflowState.findMany({ where: { projectId: project.id } });
  }

  const todoId = states.find(s => s.category === 'TODO').id;
  const inProgId = states.find(s => s.category === 'IN_PROGRESS').id;
  const doneId = states.find(s => s.category === 'DONE').id;

  const epic1 = await prisma.epic.create({
    data: {
      projectId: project.id,
      title: 'Thiết kế giao diện UI/UX mới (Phase 2 & 3)',
      statusId: inProgId,
      reporterId: admin.id,
      epicKey: project.key + '-EPIC-1',
      priority: 'high'
    }
  });

  const epic2 = await prisma.epic.create({
    data: {
      projectId: project.id,
      title: 'Tối ưu hóa hiệu năng Database',
      statusId: todoId,
      reporterId: admin.id,
      epicKey: project.key + '-EPIC-2',
      priority: 'normal'
    }
  });

  const story1 = await prisma.userStory.create({
    data: {
      projectId: project.id,
      epicId: epic1.id,
      title: 'Tái cấu trúc giao diện Kanban Board với Swimlanes ngang',
      statusId: inProgId,
      reporterId: admin.id,
      storyKey: project.key + '-US-1',
      priority: 'high'
    }
  });

  const story2 = await prisma.userStory.create({
    data: {
      projectId: project.id,
      epicId: epic1.id,
      title: 'Phát triển màn hình Backlog dạng Cây (Tree View)',
      statusId: todoId,
      reporterId: admin.id,
      storyKey: project.key + '-US-2',
      priority: 'normal'
    }
  });

  const task1 = await prisma.task.create({
    data: {
      projectId: project.id,
      storyId: story1.id,
      title: 'Cập nhật KanbanBoard.tsx để render nhóm theo User Story',
      statusId: doneId,
      reporterId: admin.id,
      taskKey: project.key + '-TASK-1',
      priority: 'high',
      assigneeId: admin.id
    }
  });

  const task2 = await prisma.task.create({
    data: {
      projectId: project.id,
      storyId: story1.id,
      title: 'Tích hợp nút tạo nhanh Contextual Creation vào Header của Làn',
      statusId: inProgId,
      reporterId: admin.id,
      taskKey: project.key + '-TASK-2',
      priority: 'normal',
      assigneeId: admin.id
    }
  });

  const task3 = await prisma.task.create({
    data: {
      projectId: project.id,
      storyId: story2.id,
      title: 'Thiết kế Component BacklogTree.tsx hiển thị phân cấp',
      statusId: todoId,
      reporterId: admin.id,
      taskKey: project.key + '-TASK-3',
      priority: 'high'
    }
  });

  const bug1 = await prisma.bug.create({
    data: {
      projectId: project.id,
      storyId: story1.id,
      title: 'Lỗi React Hook Order khi mở Modal tạo Issue (White Screen)',
      statusId: doneId,
      reporterId: admin.id,
      bugKey: project.key + '-BUG-1',
      priority: 'critical'
    }
  });

  const bug2 = await prisma.bug.create({
    data: {
      projectId: project.id,
      storyId: story2.id,
      title: 'Empty state ở Backlog thiếu nút CTA tạo Epic',
      statusId: doneId,
      reporterId: admin.id,
      bugKey: project.key + '-BUG-2',
      priority: 'high'
    }
  });

  const task4 = await prisma.task.create({
    data: {
      projectId: project.id,
      storyId: story2.id, // wait, unparented task? let's make it unparented! Oh wait, task requires storyId in schema... let's see. 
      // The schema says `storyId String @map("story_id") @db.Uuid`. It's NOT optional in schema!
      // I should assign it to story2
      title: 'Tạo thẻ Unparented cho các issue không thuộc Story',
      statusId: inProgId,
      reporterId: admin.id,
      taskKey: project.key + '-TASK-4',
      priority: 'normal'
    }
  });

  const subtask1 = await prisma.subtask.create({
    data: {
      projectId: project.id,
      taskId: task2.id,
      title: 'Thiết kế UI cho nút tạo nhanh',
      statusId: doneId,
      reporterId: admin.id,
      subtaskKey: project.key + '-SUBTASK-1'
    }
  });

  const subtask2 = await prisma.subtask.create({
    data: {
      projectId: project.id,
      taskId: task2.id,
      title: 'Gắn sự kiện onClick gọi hàm handleContextualCreate',
      statusId: todoId,
      reporterId: admin.id,
      subtaskKey: project.key + '-SUBTASK-2'
    }
  });

  const subtask3 = await prisma.subtask.create({
    data: {
      projectId: project.id,
      taskId: task2.id,
      title: 'Truyền storyId vào Context Modal',
      statusId: todoId,
      reporterId: admin.id,
      subtaskKey: project.key + '-SUBTASK-3'
    }
  });

  console.log("Đã seed dữ liệu mẫu thành công vào dự án", project.name);
}

main().catch(console.error).finally(() => prisma.$disconnect());
