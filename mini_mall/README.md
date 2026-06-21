# Mini Mall

微型电商项目，基于 Next.js 16 构建。支持商品浏览、搜索筛选、用户注册登录、购物车、会员折扣、下单结算、后台管理、个人中心。

## 技术栈

| 类别 | 技术 |
| --- | --- |
| 框架 | Next.js 16 (App Router) |
| 语言 | TypeScript |
| 样式 | TailwindCSS 4 |
| 数据库 | SQLite + Prisma 5 |
| 认证 | 自制 Cookie Session (HMAC-SHA256) |
| 校验 | Zod |

## 功能

### 前台

- 商品浏览：首页展示、详情页、搜索防抖、分类筛选、分页
- 用户认证：邮箱注册/登录、Session 持久化、登录限流（5次/15分钟）
- 购物车：加购（含数量选择）、改量、删除、懒创建
- 会员折扣：累计消费自动升级，心悦1-3级享 9.5/9.2/9 折
- 下单结算：事务保证原子性，冻结折扣价格，扣减库存，清空购物车
- 订单管理：订单列表 + 详情，模拟付款

### 后台（/admin）

- 仪表盘：商品/订单/用户/营收统计
- 商品管理：CRUD + 分类筛选 + 缩略图 + 分页
- 订单管理：列表 + 状态流转（待付款→已付款→已发货→已完成，可取消）
- 分类管理：增删改查
- 用户管理：列表查看（角色、会员等级、累计消费）

### 个人中心（/account）

- 个人信息展示 + 编辑昵称
- 会员等级卡片 + 升级进度条
- 修改密码

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 复制环境变量并填写 AUTH_SECRET
cp .env.example .env
# 编辑 .env，将 AUTH_SECRET 替换为随机字符串
# 生成方式：openssl rand -base64 32

# 3. 初始化数据库并运行迁移
npx prisma migrate dev --name init

# 4. 填充种子数据（分类、商品、管理员账号）
npm run db:seed

# 5. 启动开发服务器
npm run dev
```

打开 <http://localhost:3000> 访问。

## 管理员账号

种子数据默认创建：

| 邮箱 | 密码 | 角色 |
| --- | --- | --- |
| admin@example.com | admin123 | 管理员 |
| user@example.com | user123 | 普通用户 |

## 会员等级

| 等级 | 累计消费 | 折扣 |
| --- | --- | --- |
| 普通会员 | < ¥2,000 | 原价 |
| 心悦1级 | ≥ ¥2,000 | 9.5 折 |
| 心悦2级 | ≥ ¥5,000 | 9.2 折 |
| 心悦3级 | ≥ ¥8,000 | 9.0 折 |

- 每次下单后按**原价**累加 `totalSpent`，自动重算等级
- 折扣在下单时生效，订单快照冻结折后价格

## 项目结构

```
src/
├── app/                      # App Router 页面
│   ├── account/              # 个人中心
│   ├── admin/                # 后台管理
│   │   ├── products/         # 商品管理
│   │   ├── orders/           # 订单管理
│   │   ├── categories/       # 分类管理
│   │   └── users/            # 用户列表
│   ├── api/                  # API 路由
│   ├── cart/                 # 购物车
│   ├── login/                # 登录
│   ├── orders/               # 订单
│   ├── products/[id]/        # 商品详情
│   └── register/             # 注册
├── components/               # 可复用组件
│   ├── cart/                 # AddToCartButton, CartItemRow, CartSummary
│   ├── layout/               # Header, Footer
│   ├── orders/               # OrderStatusBadge
│   ├── products/             # ProductCard, ProductGrid, ProductSearch, CategoryFilter
│   └── ui/                   # Pagination, EmptyState
└── lib/                      # 工具
    ├── auth.ts               # Session 认证 + requireAdmin
    ├── membership.ts         # 会员等级配置
    ├── prisma.ts             # Prisma 单例
    ├── rate-limit.ts         # 登录限流
    ├── utils.ts              # formatCurrency, cn
    └── validations.ts        # Zod Schema
```

## 命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 生产构建 |
| `npm run lint` | 代码检查 |
| `npm run db:migrate` | 数据库迁移 |
| `npm run db:seed` | 填充种子数据 |
| `npm run db:studio` | Prisma Studio 管理界面 |

## 设计决策

- **Server Components 优先**：页面默认服务端渲染，仅交互组件为 Client Component
- **URL SearchParams 驱动筛选**：搜索/分类/分页通过 URL 参数传递，可分享、可收藏
- **事务保证下单原子性**：创建订单、冻结价格、扣减库存、清空购物车、更新会员等级在同一事务内完成
- **Cookie Session**：httpOnly + SameSite=Lax + HMAC-SHA256 签名，7 天有效期
- **防用户枚举**：统一"邮箱或密码错误"提示，不区分用户不存在还是密码错误
- **不做图片上传**：商品图片使用 URL 字符串

## License

MIT
