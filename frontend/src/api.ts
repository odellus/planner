import type { Category, Goal, Stats } from './types';

const API_BASE = '/api';

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch(`${API_BASE}/categories`);
  if (!res.ok) throw new Error('Failed to fetch categories');
  return res.json();
}

export async function fetchStats(): Promise<Stats> {
  const res = await fetch(`${API_BASE}/stats`);
  if (!res.ok) throw new Error('Failed to fetch stats');
  return res.json();
}

export async function toggleGoal(goalId: number): Promise<Goal> {
  const res = await fetch(`${API_BASE}/goals/${goalId}/toggle`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Failed to toggle goal');
  return res.json();
}

export async function createGoal(goal: {
  category_id: number;
  title: string;
  tag?: string;
  description?: string;
}): Promise<Goal> {
  const res = await fetch(`${API_BASE}/goals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(goal),
  });
  if (!res.ok) throw new Error('Failed to create goal');
  return res.json();
}

export async function deleteGoal(goalId: number): Promise<void> {
  const res = await fetch(`${API_BASE}/goals/${goalId}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete goal');
}

export async function seedDatabase(): Promise<void> {
  const res = await fetch(`${API_BASE}/seed`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to seed database');
}
