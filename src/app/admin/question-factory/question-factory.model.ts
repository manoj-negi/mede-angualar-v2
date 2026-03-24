import { formatDate } from '@angular/common';

export class Question {
  question_id: number;
  question: string;
  question_text_type: string;
  time_available: number;
  diff_level: number;
  answer_explanation: string;
  question_tag_id: number;
  status: number;
  question_mode: number;
  question_type: number;
  question_path: string;
  created_by: number;
  user_first_name: string;
  user_last_name: string;
  user_full_name: string;
  quiz_sub_category_id: number;
  quiz_category_id: number;
  is_company_sub_category: number;
  is_active: number;
  create_date: string;
  update_date: string;
  options: Option[];
  knowledge_areas: KnowledgeArea[];
  is_generic: number;
  quiz_category_name: string;
  knowledge_area_ids: number[];
  knowledge_area_id: number;
  knowledge_area_name: string;

  constructor(question: Partial<Question> = {}) {
    this.question_id = question.question_id ?? 0;
    this.question = question.question ?? '';
    this.question_text_type = question.question_text_type ?? '';
    this.time_available = question.time_available ?? 0;
    this.diff_level = question.diff_level ?? 0;
    this.answer_explanation = question.answer_explanation ?? '';
    this.question_tag_id = question.question_tag_id ?? 0;
    this.status = question.status ?? 0;
    this.question_mode = question.question_mode ?? 0;
    this.question_type = question.question_type ?? 0;
    this.question_path = question.question_path ?? '';
    this.created_by = question.created_by ?? 0;
    this.user_first_name = question.user_first_name ?? '';
    this.user_last_name = question.user_last_name ?? '';
    this.user_full_name = question.user_full_name ?? '';
    this.quiz_sub_category_id = question.quiz_sub_category_id ?? 0;
    this.quiz_category_id = question.quiz_category_id ?? 0;
    this.is_company_sub_category = question.is_company_sub_category ?? 0;
    this.is_active = question.is_active ?? 0;
    this.create_date = question.create_date ?? '';
    this.update_date = question.update_date ?? '';
    this.options = question.options ?? [];
    this.knowledge_areas = question.knowledge_areas ?? [];
    this.is_generic = question.is_generic ?? 0;
    this.quiz_category_name = question.quiz_category_name ?? '';
    this.knowledge_area_ids = question.knowledge_area_ids ?? [];
    this.knowledge_area_id = question.knowledge_area_id ?? 0;
    this.knowledge_area_name = question.knowledge_area_name ?? '';
  }
}

export class Option {
  question_id: number;
  option_id: number;
  option_name: string;
  is_correct: number;
  option_path: string;
  option_type: number;
  option_color: string | null;

  constructor(option: Partial<Option> = {}) {
    this.question_id = option.question_id ?? 0;
    this.option_id = option.option_id ?? 0;
    this.option_name = option.option_name ?? '';
    this.is_correct = option.is_correct ?? 0;
    this.option_path = option.option_path ?? '';
    this.option_type = option.option_type ?? 0;
    this.option_color = option.option_color ?? null;
  }
}

export class KnowledgeArea {
  knowledge_area_id: number;
  knowledge_area_name: string;
  is_generic: number;

  constructor(knowledgeArea: Partial<KnowledgeArea> = {}) {
    this.knowledge_area_id = knowledgeArea.knowledge_area_id ?? 0;
    this.knowledge_area_name = knowledgeArea.knowledge_area_name ?? '';
    this.is_generic = knowledgeArea.is_generic ?? 0;
  }
}

export interface QuestionResponse {
  status_code: number;
  message: string;
  data: Question[];
  recordsTotal?: number;

}
