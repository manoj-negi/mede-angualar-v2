export class Kudo {
  kudo_id: number;
  kudo_name: string;
  kudo_description: string;
  kudo_icon: string;
  kudo_type: number;
  is_active: number;
  kudo_locked_icon: string;
  sort_order: number;

  constructor(kudo: Partial<Kudo> = {}) {
    this.kudo_id = kudo.kudo_id ?? 0;
    this.kudo_name = kudo.kudo_name ?? '';
    this.kudo_description = kudo.kudo_description ?? '';
    this.kudo_icon = kudo.kudo_icon ?? 'assets/images/default-kudo.png';
    this.kudo_type = kudo.kudo_type ?? 0;
    this.is_active = kudo.is_active ?? 0;
    this.kudo_locked_icon = kudo.kudo_locked_icon ?? '';
    this.sort_order = kudo.sort_order ?? 0;
  }

  // Helper method to get display name with number
  getDisplayName(): string {
    return `${this.kudo_name} - ${this.kudo_type}`;
  }

  // Helper method to check if kudo is active
  isActive(): boolean {
    return this.is_active === 1;
  }
}

// API response shape
export interface KudoResponse {
  status_code: number;
  message: string;
  data: Kudo[];
}
