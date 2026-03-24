export class Tag {
  document_tag_id: number;
  document_tag_name: string;
  document_tag_image: string;
  is_active: number;
  is_delete: number;
  is_generic: number;

  constructor(tag: Partial<Tag> = {}) {
    this.document_tag_id = tag.document_tag_id ?? 0;
    this.document_tag_name = tag.document_tag_name ?? '';
    this.document_tag_image = tag.document_tag_image ?? 'assets/images/default-tag.png';
    this.is_active = tag.is_active ?? 0;
    this.is_delete = tag.is_delete ?? 0;
    this.is_generic = tag.is_generic ?? 0;
  }
}

// API response shape
export interface TagResponse {
  status_code: number;
  message: string;
  data: Tag[];
}
