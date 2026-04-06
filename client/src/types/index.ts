export type { }; // keep file as module

// ─── Core ─────────────────────────────────────────────────────

export interface User {
  // MongoDB uses string ObjectIds, not integers
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

// ─── Unit ─────────────────────────────────────────────────────

export interface Unit {
  _id: string;        // MongoDB ObjectId
  id?: string;        // alias — some responses include virtual id
  name: string;
  symbol: string;
  is_active: boolean;
  createdAt: string;  // Mongoose uses camelCase timestamps
  updatedAt: string;
}

// ─── Category ─────────────────────────────────────────────────

export interface Category {
  _id: string;
  id?: string;
  name: string;
  description: string;
  is_active: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Product ──────────────────────────────────────────────────

export interface Product {
  _id: string;
  id?: string;
  name: string;
  description: string;
  quantity: number;
  min_stock_level: number | null;
  // Image is a relative path served from the Express server
  // e.g. "uploads/products/1234567890.jpg"
  // Build full URL: `${API_BASE_URL}/${product.image}`
  image: string | null;
  unit: Unit;             // populated object (not just an ID)
  category: Category | null;  // populated object — null if not set
  is_active: boolean;
  is_low_stock: boolean;  // virtual field from Mongoose
  createdAt: string;
  updatedAt: string;
}

// ─── Inventory Transaction ────────────────────────────────────

export interface InventoryTransaction {
  _id: string;
  product: string | Product;  // may be populated or just an ID
  type: 'addition' | 'deduction';
  quantity: number;
  previous_quantity: number;
  new_quantity: number;
  notes: string;
  user: string | User;        // may be populated
  createdAt: string;
  updatedAt: string;
}

// ─── GRN ─────────────────────────────────────────────────────

export interface GrnItem {
  _id: string;
  grn: string;
  product: Product;       // populated
  quantity_received: number;
  notes: string;
}

export interface Grn {
  _id: string;
  id?: string;
  grn_number: string;
  received_by: User;      // populated
  source: string;
  received_date: string;
  notes: string;
  status: 'draft' | 'confirmed';
  confirmed_at: string | null;
  items: GrnItem[];
  createdAt: string;
  updatedAt: string;
}

// ─── Stock Issue ──────────────────────────────────────────────

export interface StockIssueItem {
  _id: string;
  stock_issue: string;
  product: Product;       // populated
  quantity_issued: number;
  notes: string;
}

export interface StockIssue {
  _id: string;
  id?: string;
  issue_number: string;
  issued_by: User;        // populated
  issued_to: string;
  issue_date: string;
  notes: string;
  status: 'draft' | 'confirmed';
  confirmed_at: string | null;
  items: StockIssueItem[];
  createdAt: string;
  updatedAt: string;
}

// ─── Shared ───────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
