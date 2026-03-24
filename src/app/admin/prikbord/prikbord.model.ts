export interface Prikbord {
  id: number;
  image_url?: string;
  title: string;
  message: string;
  user_name: string;
  department_name: string;
  creation_datetime: string;
  is_open: number;
  status: number;
  views_count?: number;
  likes_count?: number;
  comments_count?: number;
}

export interface PrikbordResponse {
  status_code: number;
  message: string;
  draw: number;
  recordsTotal: number;
  recordsFiltered: number;
  data: Prikbord[];
}

export interface PrikbordComment {
  id: number;
  comment: string;
  user_name: string;
  creation_datetime: string;
}
