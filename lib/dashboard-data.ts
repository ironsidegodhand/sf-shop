import { connectToDatabase } from "./mongodb";
import { hashPassword } from "@/lib/auth";
import { AdminUser } from "@/models/AdminUser";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Sale } from "@/models/Sale";

export type SerializedCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
};

export type SerializedProduct = {
  id: string;
  categoryId: string;
  categoryName: string;
  name: string;
  sku: string;
  description: string;
  shopRow: string;
  quantity: number;
  price: number;
  status: "in_stock" | "low_stock" | "out_of_stock";
  imageUrl: string;
  imageName: string;
  createdAt: string;
};

export type PublicProduct = {
  id: string;
  category: string;
  name: string;
  sku: string;
  description: string;
  price: number;
  imageUrl: string;
};

export type SerializedSale = {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  soldBy: string;
  customerName: string;
  notes: string;
  createdAt: string;
};

export type SerializedAdmin = {
  id: string;
  fullName: string;
  email: string;
  position: string;
  role: string;
  status: string;
  permissions: {
    products: boolean;
    sales: boolean;
    analytics: boolean;
    admins: boolean;
  };
  canManageAdmins: boolean;
  createdAt: string;
};

export type DashboardAnalytics = {
  totalProducts: number;
  totalCategories: number;
  totalAdmins: number;
  totalUnitsInStock: number;
  totalRevenue: number;
  totalSalesCount: number;
  lowStockCount: number;
  topProducts: Array<{ name: string; quantitySold: number; revenue: number }>;
  salesByCategory: Array<{ category: string; revenue: number }>;
  recentSales: SerializedSale[];
};

export type GlobalSearchResult = {
  id: string;
  type: "product" | "category" | "sale" | "admin";
  title: string;
  subtitle: string;
  href: string;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function computeProductStatus(quantity: number): "in_stock" | "low_stock" | "out_of_stock" {
  if (quantity <= 0) {
    return "out_of_stock";
  }

  if (quantity <= 5) {
    return "low_stock";
  }

  return "in_stock";
}

async function ensureUncategorizedCategory() {
  const existing = await Category.findOne({ slug: "uncategorized" });

  if (existing) {
    return existing;
  }

  return Category.create({
    name: "Uncategorized",
    slug: "uncategorized",
    description: "Products moved here when their original category is removed.",
    displayOrder: 999,
    isActive: true,
  });
}

export function createSku(name: string, categoryName: string) {
  const namePart = name
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "")
    .slice(0, 5)
    .padEnd(5, "X");
  const categoryPart = categoryName
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "")
    .slice(0, 3)
    .padEnd(3, "X");

  return `${categoryPart}-${namePart}-${Date.now().toString().slice(-4)}`;
}

export async function ensureSeedData() {
  await connectToDatabase();

  const categoryCount = await Category.countDocuments();

  if (categoryCount > 0) {
    const existingMainAdmin = await AdminUser.findOne({ role: "main_admin" });

    if (existingMainAdmin && !existingMainAdmin.passwordHash) {
      existingMainAdmin.passwordHash = hashPassword(process.env.MAIN_ADMIN_PASSWORD ?? "admin12345");
      await existingMainAdmin.save();
    }

    await AdminUser.updateMany(
      { passwordHash: { $exists: false } },
      { $set: { passwordHash: hashPassword("change-me-now") } },
    );

    return;
  }

  const categories = await Category.insertMany([
    {
      name: "WC & Sanitary Ware",
      slug: "wc-sanitary-ware",
      description: "Toilets, wash hand basins, cisterns, and bathroom ceramic fittings.",
      displayOrder: 1,
    },
    {
      name: "Pipes & Fittings",
      slug: "pipes-fittings",
      description: "PVC, PPR, elbows, sockets, reducers, clips, and pipe connection materials.",
      displayOrder: 2,
    },
    {
      name: "Valves & Drainage",
      slug: "valves-drainage",
      description: "Ball valves, traps, drains, waste fittings, and water control accessories.",
      displayOrder: 3,
    },
  ]);

  const [sanitaryCategory, pipeCategory, drainageCategory] = categories;

  const products = await Product.insertMany([
    {
      category: sanitaryCategory._id,
      name: "Modern Close-Coupled WC",
      sku: createSku("Modern Close-Coupled WC", sanitaryCategory.name),
      description: "Ceramic WC set with cistern, seat, and clean bathroom finish.",
      shopRow: "Sanitary Bay A1",
      quantity: 8,
      price: 185000,
      imageUrl:
        "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80",
      imageName: "modern-close-coupled-wc.jpg",
      status: computeProductStatus(8),
    },
    {
      category: sanitaryCategory._id,
      name: "Wall-Hung Wash Basin",
      sku: createSku("Wall-Hung Wash Basin", sanitaryCategory.name),
      description: "Compact ceramic basin for bathrooms, guest toilets, and office wash areas.",
      shopRow: "Sanitary Bay A2",
      quantity: 5,
      price: 78000,
      imageUrl:
        "https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=900&q=80",
      imageName: "wall-hung-wash-basin.jpg",
      status: computeProductStatus(5),
    },
    {
      category: pipeCategory._id,
      name: "PVC Pressure Pipe Bundle",
      sku: createSku("PVC Pressure Pipe Bundle", pipeCategory.name),
      description: "Strong PVC pipe bundle for water supply runs, repairs, and new installations.",
      shopRow: "Pipe Rack B1",
      quantity: 36,
      price: 12500,
      imageUrl:
        "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80",
      imageName: "pvc-pressure-pipe-bundle.jpg",
      status: computeProductStatus(36),
    },
    {
      category: drainageCategory._id,
      name: "Brass Ball Valve",
      sku: createSku("Brass Ball Valve", drainageCategory.name),
      description: "Reliable shut-off valve for controlling water flow during maintenance and repairs.",
      shopRow: "Valve Shelf C1",
      quantity: 22,
      price: 9500,
      imageUrl:
        "https://images.unsplash.com/photo-1605152276897-4f618f831968?auto=format&fit=crop&w=900&q=80",
      imageName: "brass-ball-valve.jpg",
      status: computeProductStatus(22),
    },
  ]);

  const mainAdmin = await AdminUser.create({
    fullName: "Main Admin",
    email: process.env.MAIN_ADMIN_EMAIL ?? "admin@sfplumbing.com",
    position: "Managing Director",
    role: "main_admin",
    passwordHash: hashPassword(process.env.MAIN_ADMIN_PASSWORD ?? "admin12345"),
    status: "active",
    permissions: {
      products: true,
      sales: true,
      analytics: true,
      admins: true,
    },
  });

  await AdminUser.create({
    fullName: "Store Sales Supervisor",
    email: "sales@sfplumbing.com",
    position: "Counter Sales Manager",
    role: "manager",
    passwordHash: hashPassword("sales12345"),
    status: "active",
    permissions: {
      products: false,
      sales: true,
      analytics: true,
      admins: false,
    },
  });

  await Sale.insertMany([
    {
      product: products[0]._id,
      productName: products[0].name,
      quantity: 2,
      unitPrice: products[0].price,
      totalAmount: products[0].price * 2,
      soldBy: mainAdmin.fullName,
      customerName: "Bluegate Renovations",
      notes: "Bathroom renovation supply, pickup confirmed.",
    },
    {
      product: products[2]._id,
      productName: products[2].name,
      quantity: 10,
      unitPrice: products[2].price,
      totalAmount: products[2].price * 10,
      soldBy: "Store Sales Supervisor",
      customerName: "Walk-in plumber",
      notes: "Pipe bundle and fittings for same-day site work.",
    },
  ]);
}

export async function getCategories(): Promise<SerializedCategory[]> {
  await ensureSeedData();

  const categories = await Category.find().sort({ displayOrder: 1, name: 1 }).lean();

  return categories.map((category) => ({
    id: String(category._id),
    name: category.name,
    slug: category.slug,
    description: category.description ?? "",
    displayOrder: category.displayOrder ?? 0,
    isActive: Boolean(category.isActive),
  }));
}

export async function getProducts(query?: string): Promise<SerializedProduct[]> {
  await ensureSeedData();

  const filter = query
    ? {
        $or: [
          { name: { $regex: query, $options: "i" } },
          { description: { $regex: query, $options: "i" } },
          { sku: { $regex: query, $options: "i" } },
          { shopRow: { $regex: query, $options: "i" } },
        ],
      }
    : {};

  const products = await Product.find(filter)
    .populate("category")
    .sort({ createdAt: -1 })
    .lean();

  return products.map((product) => ({
    id: String(product._id),
    categoryId: String(product.category?._id ?? ""),
    categoryName: product.category?.name ?? "Uncategorized",
    name: product.name,
    sku: product.sku,
    description: product.description ?? "",
    shopRow: product.shopRow,
    quantity: product.quantity,
    price: product.price,
    status: product.status,
    imageUrl: product.imageUrl ?? "",
    imageName: product.imageName ?? "",
    createdAt: new Date(product.createdAt).toISOString(),
  }));
}

/** Products that can safely be shown to customers on the public storefront. */
export async function getPublicProducts(): Promise<PublicProduct[]> {
  await ensureSeedData();

  const products = await Product.find({ quantity: { $gt: 0 } })
    .populate("category")
    .sort({ createdAt: -1 })
    .lean();

  return products.map((product) => ({
    id: String(product._id),
    category: product.category?.name ?? "Uncategorized",
    name: product.name,
    sku: product.sku,
    description: product.description ?? "",
    price: product.price,
    imageUrl: product.imageUrl ?? "",
  }));
}

export async function getRandomPublicProducts(limit = 3): Promise<PublicProduct[]> {
  await ensureSeedData();

  const products = await Product.aggregate([
    { $match: { quantity: { $gt: 0 } } },
    { $sample: { size: limit } },
    {
      $lookup: {
        from: "categories",
        localField: "category",
        foreignField: "_id",
        as: "categoryDetails",
      },
    },
    { $unwind: { path: "$categoryDetails", preserveNullAndEmptyArrays: true } },
  ]);

  return products.map((product) => ({
    id: String(product._id),
    category: product.categoryDetails?.name ?? "Uncategorized",
    name: product.name,
    sku: product.sku,
    description: product.description ?? "",
    price: product.price,
    imageUrl: product.imageUrl ?? "",
  }));
}

export async function getSales(): Promise<SerializedSale[]> {
  await ensureSeedData();

  const sales = await Sale.find().sort({ createdAt: -1 }).lean();

  return sales.map((sale) => ({
    id: String(sale._id),
    productId: String(sale.product),
    productName: sale.productName,
    quantity: sale.quantity,
    unitPrice: sale.unitPrice,
    totalAmount: sale.totalAmount,
    soldBy: sale.soldBy,
    customerName: sale.customerName ?? "",
    notes: sale.notes ?? "",
    createdAt: new Date(sale.createdAt).toISOString(),
  }));
}

export async function getAdmins(): Promise<SerializedAdmin[]> {
  await ensureSeedData();

  const admins = await AdminUser.find().sort({ createdAt: 1 }).lean();

  return admins.map((admin) => ({
    id: String(admin._id),
    fullName: admin.fullName,
    email: admin.email,
    position: admin.position,
    role: admin.role,
    status: admin.status,
    permissions: admin.permissions,
    canManageAdmins: admin.role === "main_admin" || admin.permissions.admins,
    createdAt: new Date(admin.createdAt).toISOString(),
  }));
}

export async function getAnalytics(): Promise<DashboardAnalytics> {
  await ensureSeedData();

  const [products, categories, admins, sales] = await Promise.all([
    getProducts(),
    getCategories(),
    getAdmins(),
    getSales(),
  ]);

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  const totalUnitsInStock = products.reduce((sum, product) => sum + product.quantity, 0);
  const lowStockCount = products.filter((product) => product.quantity <= 5).length;

  const productSales = new Map<string, { name: string; quantitySold: number; revenue: number }>();
  const categorySales = new Map<string, number>();

  for (const sale of sales) {
    const existingProduct = productSales.get(sale.productName) ?? {
      name: sale.productName,
      quantitySold: 0,
      revenue: 0,
    };

    existingProduct.quantitySold += sale.quantity;
    existingProduct.revenue += sale.totalAmount;
    productSales.set(sale.productName, existingProduct);

    const relatedProduct = products.find((product) => product.id === sale.productId);
    const categoryName = relatedProduct?.categoryName ?? "Other";
    categorySales.set(categoryName, (categorySales.get(categoryName) ?? 0) + sale.totalAmount);
  }

  return {
    totalProducts: products.length,
    totalCategories: categories.length,
    totalAdmins: admins.length,
    totalUnitsInStock,
    totalRevenue,
    totalSalesCount: sales.length,
    lowStockCount,
    topProducts: [...productSales.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
    salesByCategory: [...categorySales.entries()].map(([category, revenue]) => ({
      category,
      revenue,
    })),
    recentSales: sales.slice(0, 5),
  };
}

export async function createCategory(input: {
  name: string;
  description: string;
  displayOrder: number;
}) {
  await ensureSeedData();

  const slug = slugify(input.name);

  const category = await Category.create({
    name: input.name,
    slug,
    description: input.description,
    displayOrder: input.displayOrder,
  });

  return {
    id: String(category._id),
    name: category.name,
    slug: category.slug,
    description: category.description ?? "",
    displayOrder: category.displayOrder ?? 0,
    isActive: Boolean(category.isActive),
  } satisfies SerializedCategory;
}

export async function createProduct(input: {
  categoryId: string;
  name: string;
  description: string;
  shopRow: string;
  quantity: number;
  price: number;
  imageUrl: string;
  imageName: string;
}) {
  await ensureSeedData();

  const category = await Category.findById(input.categoryId);

  if (!category) {
    throw new Error("Selected category was not found.");
  }

  const product = await Product.create({
    category: category._id,
    name: input.name,
    sku: createSku(input.name, category.name),
    description: input.description,
    shopRow: input.shopRow,
    quantity: input.quantity,
    price: input.price,
    imageUrl: input.imageUrl,
    imageName: input.imageName,
    status: computeProductStatus(input.quantity),
  });

  return {
    id: String(product._id),
    categoryId: String(category._id),
    categoryName: category.name,
    name: product.name,
    sku: product.sku,
    description: product.description ?? "",
    shopRow: product.shopRow,
    quantity: product.quantity,
    price: product.price,
    status: product.status,
    imageUrl: product.imageUrl ?? "",
    imageName: product.imageName ?? "",
    createdAt: new Date(product.createdAt).toISOString(),
  } satisfies SerializedProduct;
}

export async function createSale(input: {
  productId: string;
  quantity: number;
  soldBy: string;
  customerName: string;
  notes: string;
}) {
  await ensureSeedData();

  const product = await Product.findById(input.productId).populate("category");

  if (!product) {
    throw new Error("Product was not found.");
  }

  if (product.quantity < input.quantity) {
    throw new Error("Not enough product in stock for this sale.");
  }

  const totalAmount = product.price * input.quantity;

  const sale = await Sale.create({
    product: product._id,
    productName: product.name,
    quantity: input.quantity,
    unitPrice: product.price,
    totalAmount,
    soldBy: input.soldBy,
    customerName: input.customerName,
    notes: input.notes,
  });

  product.quantity -= input.quantity;
  product.status = computeProductStatus(product.quantity);
  await product.save();

  return {
    id: String(sale._id),
    productId: String(product._id),
    productName: sale.productName,
    quantity: sale.quantity,
    unitPrice: sale.unitPrice,
    totalAmount: sale.totalAmount,
    soldBy: sale.soldBy,
    customerName: sale.customerName ?? "",
    notes: sale.notes ?? "",
    createdAt: new Date(sale.createdAt).toISOString(),
  } satisfies SerializedSale;
}

export async function createAdmin(input: {
  fullName: string;
  email: string;
  position: string;
  role: "main_admin" | "admin" | "manager" | "sales" | "inventory";
  password: string;
  status: "active" | "inactive";
  permissions: {
    products: boolean;
    sales: boolean;
    analytics: boolean;
    admins: boolean;
  };
}) {
  await ensureSeedData();

  const admin = await AdminUser.create({
    ...input,
    passwordHash: hashPassword(input.password),
  });

  return {
    id: String(admin._id),
    fullName: admin.fullName,
    email: admin.email,
    position: admin.position,
    role: admin.role,
    status: admin.status,
    permissions: admin.permissions,
    canManageAdmins: admin.role === "main_admin" || admin.permissions.admins,
    createdAt: new Date(admin.createdAt).toISOString(),
  } satisfies SerializedAdmin;
}

export async function updateAdmin(
  adminId: string,
  input: {
    fullName: string;
    email: string;
    position: string;
    role: "main_admin" | "admin" | "manager" | "sales" | "inventory";
    status: "active" | "inactive";
    permissions: {
      products: boolean;
      sales: boolean;
      analytics: boolean;
      admins: boolean;
    };
    password?: string;
  },
) {
  await ensureSeedData();

  const admin = await AdminUser.findById(adminId);

  if (!admin) {
    throw new Error("Admin account was not found.");
  }

  admin.fullName = input.fullName;
  admin.email = input.email;
  admin.position = input.position;
  admin.role = input.role;
  admin.status = input.status;
  admin.permissions = input.permissions;

  if (input.password && input.password.trim()) {
    admin.passwordHash = hashPassword(input.password);
  }

  await admin.save();

  return {
    id: String(admin._id),
    fullName: admin.fullName,
    email: admin.email,
    position: admin.position,
    role: admin.role,
    status: admin.status,
    permissions: admin.permissions,
    canManageAdmins: admin.role === "main_admin" || admin.permissions.admins,
    createdAt: new Date(admin.createdAt).toISOString(),
  } satisfies SerializedAdmin;
}

export async function deleteAdmin(adminId: string) {
  await ensureSeedData();

  const admin = await AdminUser.findById(adminId);

  if (!admin) {
    throw new Error("Admin account was not found.");
  }

  if (admin.role === "main_admin") {
    throw new Error("Main admin accounts cannot be deleted.");
  }

  await AdminUser.findByIdAndDelete(adminId);

  return { success: true };
}

export async function deleteProduct(productId: string) {
  await ensureSeedData();

  const product = await Product.findByIdAndDelete(productId);

  if (!product) {
    throw new Error("Product was not found.");
  }

  return { success: true };
}

export async function deleteCategory(categoryId: string) {
  await ensureSeedData();

  const category = await Category.findById(categoryId);

  if (!category) {
    throw new Error("Category was not found.");
  }

  if (category.slug === "uncategorized") {
    throw new Error("The Uncategorized category cannot be deleted.");
  }

  const uncategorizedCategory = await ensureUncategorizedCategory();

  await Product.updateMany(
    { category: category._id },
    { $set: { category: uncategorizedCategory._id } },
  );

  await Category.findByIdAndDelete(categoryId);

  return {
    success: true,
    reassignedCategoryId: String(uncategorizedCategory._id),
    reassignedCategoryName: uncategorizedCategory.name,
  };
}

export async function getGlobalSearchResults(query: string): Promise<GlobalSearchResult[]> {
  await ensureSeedData();

  const normalized = query.trim();

  if (!normalized) {
    return [];
  }

  const expression = { $regex: normalized, $options: "i" };

  const [products, categories, sales, admins] = await Promise.all([
    Product.find({
      $or: [{ name: expression }, { description: expression }, { sku: expression }, { shopRow: expression }],
    })
      .limit(5)
      .lean(),
    Category.find({
      $or: [{ name: expression }, { description: expression }, { slug: expression }],
    })
      .limit(5)
      .lean(),
    Sale.find({
      $or: [{ productName: expression }, { customerName: expression }, { soldBy: expression }, { notes: expression }],
    })
      .limit(5)
      .lean(),
    AdminUser.find({
      $or: [{ fullName: expression }, { email: expression }, { position: expression }, { role: expression }],
    })
      .limit(5)
      .lean(),
  ]);

  return [
    ...products.map((product) => ({
      id: String(product._id),
      type: "product" as const,
      title: product.name,
      subtitle: `${product.sku} · ${product.shopRow} · ${product.quantity} in stock`,
      href: "/dashboard/products",
    })),
    ...categories.map((category) => ({
      id: String(category._id),
      type: "category" as const,
      title: category.name,
      subtitle: category.description || category.slug,
      href: "/dashboard/categories",
    })),
    ...sales.map((sale) => ({
      id: String(sale._id),
      type: "sale" as const,
      title: sale.productName,
      subtitle: `${sale.customerName || "Walk-in customer"} · ${sale.quantity} units`,
      href: "/dashboard/sales",
    })),
    ...admins.map((admin) => ({
      id: String(admin._id),
      type: "admin" as const,
      title: admin.fullName,
      subtitle: `${admin.position} · ${admin.email}`,
      href: "/dashboard/admins",
    })),
  ].slice(0, 12);
}
