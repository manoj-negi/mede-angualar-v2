import { formatDate } from '@angular/common';

export class News {
  news_id: number;
  title: string;
  is_active: number;
  image: string;
  create_date: string;
  update_date: string;
  created_by: number;
  updated_by: number;
  news_sub_title: string;
  owner_name: string;
  is_company_specific: number;
  like_count: number | null;
  dislike_count: number | null;
  comment_count: number | null;
  is_scheduled: number;
  schedule_date: string;
  send_push: number;
  user_roles: string | null;
  content_read_by: number | null;
  departments: number;

  constructor(news: Partial<News> = {}) {
    this.news_id = news.news_id ?? this.getRandomID();
    this.title = news.title ?? '';
    this.is_active = news.is_active ?? 1;
    // Construct full image URL from filename
    // this.image = this.constructImageUrl(news.image) ?? 'assets/images/default-news.jpg';
    this.image = news.image ?? 'assets/images/default-news.jpg';
    this.create_date =
      news.create_date ?? formatDate(new Date(), 'yyyy-MM-ddTHH:mm:ss', 'en');
    this.update_date =
      news.update_date ?? formatDate(new Date(), 'yyyy-MM-ddTHH:mm:ss', 'en');
    this.created_by = news.created_by ?? 0;
    this.updated_by = news.updated_by ?? 0;
    this.news_sub_title = news.news_sub_title ?? '';
    this.owner_name = news.owner_name ?? '';
    this.is_company_specific = news.is_company_specific ?? 0;
    this.like_count = news.like_count ?? null;
    this.dislike_count = news.dislike_count ?? null;
    this.comment_count = news.comment_count ?? null;
    this.is_scheduled = news.is_scheduled ?? 0;
    this.schedule_date =
      news.schedule_date ?? formatDate(new Date(), 'yyyy-MM-dd HH:mm:ss', 'en');
    this.send_push = news.send_push ?? 0;
    this.user_roles = news.user_roles ?? null;
    this.content_read_by = news.content_read_by ?? null;
    this.departments = news.departments ?? 0;
  }

  private getRandomID(): number {
    const S4 = () => ((1 + Math.random()) * 0x10000) | 0;
    return S4() + S4();
  }

  private constructImageUrl(imageName: string | undefined): string | undefined {
    if (!imageName) return undefined;
    
    // If it's already a full URL, return as-is
    if (imageName.startsWith('http')) {
      return imageName;
    }
    
    // If it's a filename, construct the full URL
    const baseUrl = 'https://emplex.s3.eu-west-2.amazonaws.com/beta/news/';
    return `${baseUrl}${imageName}`;
  }
}

// API response shape
export interface NewsResponse {
  status_code: number;
  message: string;
  draw: number;
  recordsTotal: number;
  recordsFiltered: number;
  data: News[];
}
