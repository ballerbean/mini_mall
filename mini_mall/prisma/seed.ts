import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clean existing data
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.create({
    data: {
      email: "admin@example.com",
      password: adminPassword,
      name: "管理员",
      role: "admin",
    },
  });
  console.log(`  ✅ Admin user: admin@example.com / admin123`);

  // Create test user
  const userPassword = await bcrypt.hash("user123", 10);
  await prisma.user.create({
    data: {
      email: "user@example.com",
      password: userPassword,
      name: "测试用户",
      role: "user",
    },
  });
  console.log(`  ✅ Test user: user@example.com / user123`);

  // Create categories
  const categories = await Promise.all([
    prisma.category.create({
      data: { name: "电子产品", slug: "electronics" },
    }),
    prisma.category.create({
      data: { name: "服装", slug: "clothing" },
    }),
    prisma.category.create({
      data: { name: "家居生活", slug: "home" },
    }),
    prisma.category.create({
      data: { name: "图书", slug: "books" },
    }),
    prisma.category.create({
      data: { name: "食品", slug: "food" },
    }),
    prisma.category.create({
      data: { name: "运动户外", slug: "sports" },
    }),
  ]);
  console.log(`  ✅ ${categories.length} categories created`);

  // Create products
  const products = [
    // Electronics
    {
      name: "无线蓝牙耳机",
      description: "高品质降噪蓝牙耳机，续航长达30小时",
      price: 299,
      stock: 100,
      categoryId: categories[0].id,
      image: "https://picsum.photos/seed/earphone/400/400",
    },
    {
      name: "机械键盘",
      description: "Cherry MX 青轴机械键盘，RGB背光",
      price: 599,
      stock: 50,
      categoryId: categories[0].id,
      image: "https://picsum.photos/seed/keyboard/400/400",
    },
    {
      name: "便携充电宝",
      description: "20000mAh大容量，支持快充",
      price: 149,
      stock: 200,
      categoryId: categories[0].id,
      image: "https://picsum.photos/seed/powerbank/400/400",
    },
    // Clothing
    {
      name: "纯棉T恤",
      description: "100%纯棉，舒适透气，多色可选",
      price: 79,
      stock: 300,
      categoryId: categories[1].id,
      image: "https://picsum.photos/seed/tshirt/400/400",
    },
    {
      name: "修身牛仔裤",
      description: "经典五袋款，弹力舒适面料",
      price: 259,
      stock: 80,
      categoryId: categories[1].id,
      image: "https://picsum.photos/seed/jeans/400/400",
    },
    {
      name: "运动跑鞋",
      description: "轻量缓震，适合日常跑步训练",
      price: 499,
      stock: 60,
      categoryId: categories[1].id,
      image: "https://picsum.photos/seed/sneakers/400/400",
    },
    // Home
    {
      name: "智能台灯",
      description: "无频闪LED护眼台灯，触控调光",
      price: 189,
      stock: 120,
      categoryId: categories[2].id,
      image: "https://picsum.photos/seed/lamp/400/400",
    },
    {
      name: "不锈钢保温杯",
      description: "500ml真空保温，12小时保温",
      price: 99,
      stock: 250,
      categoryId: categories[2].id,
      image: "https://picsum.photos/seed/bottle/400/400",
    },
    {
      name: "记忆棉枕头",
      description: "人体工学曲线设计，缓解颈椎压力",
      price: 169,
      stock: 90,
      categoryId: categories[2].id,
      image: "https://picsum.photos/seed/pillow/400/400",
    },
    // Books
    {
      name: "深入理解计算机系统",
      description: "计算机科学经典教材，第三版",
      price: 139,
      stock: 40,
      categoryId: categories[3].id,
      image: "https://picsum.photos/seed/csbook/400/400",
    },
    {
      name: "设计模式：可复用面向对象软件",
      description: "GoF 经典之作，软件工程师必读",
      price: 89,
      stock: 55,
      categoryId: categories[3].id,
      image: "https://picsum.photos/seed/designpattern/400/400",
    },
    // Food
    {
      name: "坚果礼盒",
      description: "每日坚果混合装，6种坚果搭配",
      price: 128,
      stock: 150,
      categoryId: categories[4].id,
      image: "https://picsum.photos/seed/nuts/400/400",
    },
    {
      name: "有机绿茶",
      description: "明前采摘，清香回甘，250g装",
      price: 68,
      stock: 200,
      categoryId: categories[4].id,
      image: "https://picsum.photos/seed/tea/400/400",
    },
    // Sports
    {
      name: "瑜伽垫",
      description: "加厚防滑，附带背带，方便携带",
      price: 119,
      stock: 100,
      categoryId: categories[5].id,
      image: "https://picsum.photos/seed/yogamat/400/400",
    },
    {
      name: "跳绳",
      description: "专业竞速跳绳，钢丝绳芯，PVC包裹",
      price: 49,
      stock: 180,
      categoryId: categories[5].id,
      image: "https://picsum.photos/seed/jumprope/400/400",
    },
  ];

  for (const product of products) {
    await prisma.product.create({ data: product });
  }
  console.log(`  ✅ ${products.length} products created`);

  console.log("🎉 Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
