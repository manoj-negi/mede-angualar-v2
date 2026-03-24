export interface Quiz {
  id: number;
  question: string;
  question_type: string;
  is_active: number;
  create_date: string;
  question_type_display?: string;
}

export interface QuizResponse {
  status_code: number;
  message: string;
  data: Quiz[];
}
