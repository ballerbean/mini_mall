import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("请输入有效的邮箱地址"),
  password: z.string().min(6, "密码至少6位"),
});

export const registerSchema = z.object({
  email: z.string().email("请输入有效的邮箱地址"),
  password: z.string().min(6, "密码至少6位"),
  name: z
    .string()
    .min(1, "请输入用户名")
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export const productSchema = z.object({
  name: z.string().min(1, "请输入商品名称"),
  description: z.string().min(1, "请输入商品描述"),
  price: z.number().positive("价格必须大于0"),
  image: z.string().optional(),
  stock: z.number().int().min(0, "库存不能为负数"),
  categoryId: z.string().min(1, "请选择分类"),
});

export const categorySchema = z.object({
  name: z.string().min(1, "请输入分类名称"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
