export interface Department {
  department_id: number;
  department_name: string;
}

export interface Level {
  level_id: number;
  module_id: number;
  course_id: number;
  name: string;
  description: string;
  icon: string;
  order: number;
  locked: number;
  status: number;
  is_active: number;
  created_by: number;
  updated_by: number;
  create_date: string;
  update_date: string;
  module_name: string;
  course_name: string;
  level_type: string;
}

export interface Module {
  module_id: number;
  course_id: number;
  course_name: string;
  module_type: number;
  module_name: string;
  module_description: string;
  module_icon: string;
  module_locked_icon: string;
  is_active: number;
  sort_order: number;
  score: number;
  score_count: number;
  pass_percentage: number;
  created_by: number;
  updated_by: number;
  creation_datetime: string;
  updation_datetime: string;
  module_banner_icon: string;
  is_show_result: number;
  is_feedback_required: number;
  tag_id: number;
  is_generic: number;
  levels: Level[];
}

export interface Course {
  course_id: number;
  course_name: string;
  course_description: string;
  course_icon: string;
  course_type: number;
  is_active: number;
  sort_order: number;
  is_locked: number;
  is_generic: number;
  creation_datetime: string | null;
  updation_datetime: string;
  knowledge_area_id: number;
  knowledge_area_name: string;
  knowledge_area_icon: string;
  departments: Department[];
  user_roles: any[];
  modules: Module[];
  module_counts: number;
}

export interface CourseResponse {
  status_code: number;
  message: string;
  data: Course[];
}

export interface Category {
  knowledge_area_id: number;
  quiz_category_id: number;
  quiz_category_name: string;
  quiz_category_banner_image: string;
  is_active: number;
}

export interface KnowledgeAreaCourse {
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
  updation_datetime: string;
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
  courses: KnowledgeAreaCourse[];
}

export interface KnowledgeAreaResponse {
  status_code: number;
  message: string;
  data: KnowledgeArea[];
}
