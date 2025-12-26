import { getDatabase } from './init';
import { Product, ProductFormData, ProductCategory } from '@/types';

function generateId(): string {
  return `prod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function rowToProduct(row: any): Product {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    category: row.category as ProductCategory,
    barcode: row.barcode || undefined,
    sku: row.sku || undefined,
    stock: row.stock,
    imageUri: row.image_uri || undefined,
    description: row.description || undefined,
    isAvailable: row.is_available === 1,
    soldThisMonth: row.sold_this_month || 0,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export async function getAllProducts(): Promise<Product[]> {
  const db = getDatabase();
  const rows = await db.getAllAsync(
    'SELECT * FROM products ORDER BY created_at DESC'
  );
  return rows.map(rowToProduct);
}

export async function getProductById(id: string): Promise<Product | null> {
  const db = getDatabase();
  const row = await db.getFirstAsync(
    'SELECT * FROM products WHERE id = ?',
    [id]
  );
  return row ? rowToProduct(row) : null;
}

export async function getProductByBarcode(barcode: string): Promise<Product | null> {
  const db = getDatabase();
  const row = await db.getFirstAsync(
    'SELECT * FROM products WHERE barcode = ?',
    [barcode]
  );
  return row ? rowToProduct(row) : null;
}

export async function searchProducts(query: string): Promise<Product[]> {
  const db = getDatabase();
  const searchTerm = `%${query}%`;
  const rows = await db.getAllAsync(
    'SELECT * FROM products WHERE name LIKE ? OR barcode LIKE ? ORDER BY name',
    [searchTerm, searchTerm]
  );
  return rows.map(rowToProduct);
}

export async function getProductsByCategory(category: ProductCategory): Promise<Product[]> {
  const db = getDatabase();
  const rows = await db.getAllAsync(
    'SELECT * FROM products WHERE category = ? ORDER BY name',
    [category]
  );
  return rows.map(rowToProduct);
}

export async function createProduct(data: ProductFormData): Promise<Product> {
  const db = getDatabase();
  const id = generateId();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO products (id, name, price, category, barcode, stock, image_uri, description, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      data.name,
      data.price,
      data.category,
      data.barcode || null,
      data.stock,
      data.imageUri || null,
      data.description || null,
      now,
      now,
    ]
  );

  const product = await getProductById(id);
  if (!product) throw new Error('Failed to create product');
  return product;
}

export async function updateProduct(id: string, data: Partial<ProductFormData>): Promise<Product> {
  const db = getDatabase();
  const now = new Date().toISOString();

  const updates: string[] = [];
  const values: any[] = [];

  if (data.name !== undefined) {
    updates.push('name = ?');
    values.push(data.name);
  }
  if (data.price !== undefined) {
    updates.push('price = ?');
    values.push(data.price);
  }
  if (data.category !== undefined) {
    updates.push('category = ?');
    values.push(data.category);
  }
  if (data.barcode !== undefined) {
    updates.push('barcode = ?');
    values.push(data.barcode || null);
  }
  if (data.stock !== undefined) {
    updates.push('stock = ?');
    values.push(data.stock);
  }
  if (data.imageUri !== undefined) {
    updates.push('image_uri = ?');
    values.push(data.imageUri || null);
  }
  if (data.description !== undefined) {
    updates.push('description = ?');
    values.push(data.description || null);
  }

  updates.push('updated_at = ?');
  values.push(now);
  values.push(id);

  await db.runAsync(
    `UPDATE products SET ${updates.join(', ')} WHERE id = ?`,
    values
  );

  const product = await getProductById(id);
  if (!product) throw new Error('Product not found');
  return product;
}

export async function deleteProduct(id: string): Promise<void> {
  const db = getDatabase();
  await db.runAsync('DELETE FROM products WHERE id = ?', [id]);
}

export async function updateProductStock(id: string, quantity: number): Promise<void> {
  const db = getDatabase();
  await db.runAsync(
    'UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ?',
    [quantity, new Date().toISOString(), id]
  );
}

export async function getProductCount(): Promise<number> {
  const db = getDatabase();
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM products'
  );
  return result?.count || 0;
}

export async function getLowStockProducts(threshold: number = 10): Promise<Product[]> {
  const db = getDatabase();
  const rows = await db.getAllAsync(
    'SELECT * FROM products WHERE stock <= ? AND is_available = 1 ORDER BY stock ASC',
    [threshold]
  );
  return rows.map(rowToProduct);
}
