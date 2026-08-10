const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const pg = require('pg');

const connectionString = process.env.DATABASE_URL || "postgresql://postgres:hoanganh123@localhost:5433/smarttask?schema=public";
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting key migration...");

  // 0. Migrate Epics: -E- to -EPIC-
  const epics = await prisma.epic.findMany();
  console.log(`Found ${epics.length} Epics to migrate.`);
  for (const epic of epics) {
    if (epic.epicKey.includes("-E-")) {
      const newKey = epic.epicKey.replace("-E-", "-EPIC-");
      await prisma.epic.update({
        where: { id: epic.id },
        data: { epicKey: newKey }
      });
      console.log(`Updated Epic: ${epic.epicKey} -> ${newKey}`);
    }
  }

  // 1. Migrate UserStories: -S- to -US-
  const stories = await prisma.userStory.findMany();
  console.log(`Found ${stories.length} User Stories to migrate.`);
  for (const story of stories) {
    if (story.storyKey.includes("-S-")) {
      const newKey = story.storyKey.replace("-S-", "-US-");
      await prisma.userStory.update({
        where: { id: story.id },
        data: { storyKey: newKey }
      });
      console.log(`Updated User Story: ${story.storyKey} -> ${newKey}`);
    }
  }

  // 2. Migrate Tasks: -T- to -TASK- or -BUG- based on type
  const tasks = await prisma.task.findMany();
  console.log(`Found ${tasks.length} Tasks to migrate.`);
  for (const task of tasks) {
    if (task.taskKey.includes("-T-")) {
      const prefix = task.type === "bug" ? "-BUG-" : "-TASK-";
      const newKey = task.taskKey.replace("-T-", prefix);
      await prisma.task.update({
        where: { id: task.id },
        data: { taskKey: newKey }
      });
      console.log(`Updated Task: ${task.taskKey} -> ${newKey}`);
    }
  }

  // 3. Migrate Subtasks: -ST- or -SUB- to -SUBTASK-
  const subtasks = await prisma.subtask.findMany();
  console.log(`Found ${subtasks.length} Subtasks to migrate.`);
  for (const subtask of subtasks) {
    let newKey = null;
    if (subtask.subtaskKey.includes("-ST-")) {
      newKey = subtask.subtaskKey.replace("-ST-", "-SUBTASK-");
    } else if (subtask.subtaskKey.includes("-SUB-")) {
      newKey = subtask.subtaskKey.replace("-SUB-", "-SUBTASK-");
    }
    if (newKey) {
      await prisma.subtask.update({
        where: { id: subtask.id },
        data: { subtaskKey: newKey }
      });
      console.log(`Updated Subtask: ${subtask.subtaskKey} -> ${newKey}`);
    }
  }

  // 4. Migrate Bugs: -B- to -BUG-
  const bugs = await prisma.bug.findMany();
  console.log(`Found ${bugs.length} Bugs to migrate.`);
  for (const bug of bugs) {
    if (bug.bugKey.includes("-B-")) {
      const newKey = bug.bugKey.replace("-B-", "-BUG-");
      await prisma.bug.update({
        where: { id: bug.id },
        data: { bugKey: newKey }
      });
      console.log(`Updated Bug: ${bug.bugKey} -> ${newKey}`);
    }
  }

  console.log("Key migration completed successfully!");
}

main().catch(console.error).finally(() => prisma.$disconnect());
