const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const pg = require("pg");
const bcrypt = require("bcryptjs");

const connectionString = "postgresql://postgres:hoanganh123@localhost:5433/smarttask?schema=public";

const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database with test accounts...");

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash("password123", salt);

  const testAccounts = [
    {
      email: "admin@smarttask.test",
      fullName: "Admin SmartTask",
      passwordHash,
      isActive: true,
      isVerified: true,
    },
    {
      email: "pm@smarttask.test",
      fullName: "Project Manager",
      passwordHash,
      isActive: true,
      isVerified: true,
    },
    {
      email: "dev@smarttask.test",
      fullName: "Developer User",
      passwordHash,
      isActive: true,
      isVerified: true,
    },
    {
      email: "tester@smarttask.test",
      fullName: "Tester User",
      passwordHash,
      isActive: true,
      isVerified: true,
    },
    {
      email: "viewer@smarttask.test",
      fullName: "Viewer User",
      passwordHash,
      isActive: true,
      isVerified: true,
    }
  ];

  for (const account of testAccounts) {
    const existing = await prisma.user.findFirst({
      where: { email: account.email }
    });

    if (existing) {
      console.log(`User ${account.email} already exists, skipping.`);
    } else {
      const created = await prisma.user.create({
        data: account
      });
      console.log(`Created user: ${created.email} (${created.fullName})`);
    }
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
