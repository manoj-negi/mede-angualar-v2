export interface Category {
  knowledge_area_id: number;
  quiz_category_id: number;
  quiz_category_name: string;
  quiz_category_banner_image: string;
  is_active: number;
}

export interface Course {
  knowledge_area_id: number;
  course_id: number;
  course_name: string;
  course_description: string;
  course_icon: string;
  course_locked_icon: string;
  course_type: number;
  is_generic: number;
  is_active: number;
  is_locked: number;
  sort_order: number;
  creation_datetime: string | null;
  updation_datetime: string | null;
}

export interface KnowledgeArea {
  knowledge_area_id: number;
  is_locked: number;
  is_active: number;
  sort_order: number;
  is_generic: number;
  knowledge_area_name: string;
  knowledge_area_description: string;
  knowledge_area_banner_icon: string;
  knowledge_area_icon: string;
  categories: Category[];
  courses: Course[];
}

export interface KnowledgeAreaApiResponse {
  status_code: number;
  message: string;
  data: KnowledgeArea[];
}
