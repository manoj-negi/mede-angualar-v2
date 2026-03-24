// export interface Polls {
//   id: number;
//   question: string;
//   poll_type: string;
//   is_active: number;
//   creation_datetime: string;
//   poll_type_display?: string;
//   votes_count?: number;
//   roles_count?: number;
//   departments_count?: number;
//   poll_name?: string;
//   poll_description?: string;
//   type?: string;
//   options?: Array<{
//     option_name: string;
//     option_type: string;
//     is_correct: string;
//     option_path: string;
//     option_color: string;
//   }>;
//   department_ids?: Array<{ department_id: number }>;
//   user_role_ids?: Array<{ user_role_id: number }>;
// }

// export interface PollsResponse {
//   status_code: number;
//   message: string;
//   data: Polls[];
// }

// Defines the structure for a single option in a poll's `options` array.
export interface PollOption {
  question_id: number;
  option_id: number;
  option_name: string;
  is_correct: 0 | 1; // Using literal types for boolean-like numbers
  option_path: string;
  option_type: number;
  option_color: string;
}

// Defines the structure for a single department in a poll's `departments` array.
export interface Department {
  department_id: number;
  department_name: string;
}

// Defines the structure for a single role in a poll's `user_roles` array.
export interface UserRole {
  user_role_id: number;
  user_role_name: string;
}

// The main interface for a single Poll object, updated to match the API response.
export interface Polls {
  // `id` is a convenience property added by your service for consistency.
  id: number;

  // --- Properties directly from the API ---
  poll_id: number;
  poll_name: string;
  poll_description: string;
  poll_type: number; // Corrected from string to number
  is_active: 0 | 1; // Corrected to be a number (0 or 1)
  sort_order: number;
  is_generic: number;
  question_id: number;
  question: string;
  question_text_type: string;
  time_available: number;
  diff_level: number;
  answer_explanation: string;
  question_tag_id: number;
  creation_datetime: string;
  updation_datetime: string;
  departments: Department[]; // Uses the new Department interface
  user_roles: UserRole[];   // Uses the new UserRole interface
  options: PollOption[];     // Uses the new PollOption interface

  // --- Optional properties added by the service/component for display purposes ---
  poll_type_display?: string;
  votes_count?: number;
  roles_count?: number;
  departments_count?: number;
}

// Defines the structure for the top-level API response.
export interface PollsResponse {
  status_code: number;
  message: string;
  data: Polls[];
}
