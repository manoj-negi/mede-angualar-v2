export interface IdeaCategory {
  idea_category_id: number;
  idea_category_name: string;
  is_active: number;
}

export interface IdeaCategoryApiResponse {
  status_code: number;
  message: string;
  data: IdeaCategory[];
}
