export interface Goal {
  id: number;
  category_id: number;
  title: string;
  tag: string | null;
  description: string | null;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  color: string;
  order: number;
  goals: Goal[];
}

export interface Stats {
  total: number;
  completed: number;
  percent: number;
}

export type CategoryColor = 'violet' | 'sky' | 'amber' | 'emerald' | 'rose';
