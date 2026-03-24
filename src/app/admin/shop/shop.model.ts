export class Order {
  order_id: number;
  company_id: number;
  company_name: string;
  department_id: number;
  department_name: string;
  product_id: number;
  product_name: string;
  product_description: string;
  order_price: number;
  order_status: number;
  creation_datetime: string;
  updation_datetime: string | null;
  ordered_by_id: number;
  ordered_by: string;
  product_icons: ProductIcon[];

  constructor(order: Partial<Order> = {}) {
    this.order_id = order.order_id ?? 0;
    this.company_id = order.company_id ?? 0;
    this.company_name = order.company_name ?? '';
    this.department_id = order.department_id ?? 0;
    this.department_name = order.department_name ?? '';
    this.product_id = order.product_id ?? 0;
    this.product_name = order.product_name ?? '';
    this.product_description = order.product_description ?? '';
    this.order_price = order.order_price ?? 0;
    this.order_status = order.order_status ?? 0;
    this.creation_datetime = order.creation_datetime ?? '';
    this.updation_datetime = order.updation_datetime ?? null;
    this.ordered_by_id = order.ordered_by_id ?? 0;
    this.ordered_by = order.ordered_by ?? '';
    this.product_icons = order.product_icons ?? [];
  }
}

export class Product {
  product_id: number;
  product_name: string;
  product_description: string;
  product_price: number;
  total_stock_count: number;
  is_generic: number;
  is_active: number;
  product_icons: ProductIcon[];
  stock_left_count: number;

  constructor(product: Partial<Product> = {}) {
    this.product_id = product.product_id ?? 0;
    this.product_name = product.product_name ?? '';
    this.product_description = product.product_description ?? '';
    this.product_price = product.product_price ?? 0;
    this.total_stock_count = product.total_stock_count ?? 0;
    this.is_generic = product.is_generic ?? 0;
    this.is_active = product.is_active ?? 0;
    this.product_icons = product.product_icons ?? [];
    this.stock_left_count = product.stock_left_count ?? 0;
  }
}

export class ProductIcon {
  product_id: number;
  product_icon: string;
  is_default: number;

  constructor(icon: Partial<ProductIcon> = {}) {
    this.product_id = icon.product_id ?? 0;
    this.product_icon = icon.product_icon ?? '';
    this.is_default = icon.is_default ?? 0;
  }
}

export interface OrderResponse {
  status_code: number;
  message: string;
  data: Order[];
}

export interface ProductResponse {
  status_code: number;
  message: string;
  data: Product[];
}
