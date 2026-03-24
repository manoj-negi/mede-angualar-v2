export interface IdeaGenerator {
  idea_id: number;
  idea_title: string;
  idea_description: string;
  idea_image: string;
  user_first_name: string;
  user_last_name: string;
  department_name: string;
  creation_datetime: string;
  views_count: number;
  votes_count: number;
  comments_count: number;
  status: number;
  is_active: number;
}

export interface IdeaGeneratorResponse {
  status_code: number;
  message: string;
  data: IdeaGenerator[];
}

export interface IdeaComment {
  comment: string;
  comment_by: string;
  creation_datetime: string;
}

