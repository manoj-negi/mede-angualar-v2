export interface KnowledgeArea {
  knowledge_area_id: number;
  knowledge_area_name: string;
  is_generic: number;
}

export class QuizCategory {
  quiz_category_id: number;
  quiz_category_name: string;
  quiz_category_banner_image: string;
  is_active: number;
  is_generic: number;
  knowledge_areas: KnowledgeArea[];

  constructor(quizCategory: Partial<QuizCategory> = {}) {
    this.quiz_category_id = quizCategory.quiz_category_id ?? 0;
    this.quiz_category_name = quizCategory.quiz_category_name ?? '';
    this.quiz_category_banner_image = quizCategory.quiz_category_banner_image ?? 'assets/images/default-category.png';
    this.is_active = quizCategory.is_active ?? 0;
    this.is_generic = quizCategory.is_generic ?? 0;
    this.knowledge_areas = quizCategory.knowledge_areas ?? [];
  }

  // Helper method to get knowledge areas as comma-separated string
  getKnowledgeAreasString(): string {
    return this.knowledge_areas.map(ka => ka.knowledge_area_name).join(', ');
  }
}

// API response shape
export interface QuizCategoryResponse {
  status_code: number;
  message: string;
  data: QuizCategory[];
}
