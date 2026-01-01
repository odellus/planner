import { useEffect, useState } from 'react';
import type { Category, Goal, Stats } from './types';
import {
  fetchCategories,
  fetchStats,
  toggleGoal,
  createGoal,
  updateGoal,
  deleteGoal,
  createCategory,
  deleteCategory,
  seedDatabase,
} from './api';

const COLORS = ['violet', 'sky', 'amber', 'emerald', 'rose'] as const;

function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, completed: 0, percent: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // UI state
  const [addingGoalTo, setAddingGoalTo] = useState<number | null>(null);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalTag, setNewGoalTag] = useState('');
  const [newGoalDesc, setNewGoalDesc] = useState('');
  const [editingGoal, setEditingGoal] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState<string>('violet');

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Load data
  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      await seedDatabase();
      const [cats, st] = await Promise.all([fetchCategories(), fetchStats()]);
      setCategories(cats);
      setStats(st);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
      setLoading(false);
    }
  }

  async function refreshStats() {
    const st = await fetchStats();
    setStats(st);
  }

  // Goal handlers
  const handleToggle = async (e: React.MouseEvent, goalId: number) => {
    e.stopPropagation();
    try {
      const updatedGoal = await toggleGoal(goalId);
      setCategories(cats =>
        cats.map(cat => ({
          ...cat,
          goals: cat.goals.map(g => (g.id === goalId ? updatedGoal : g)),
        }))
      );
      refreshStats();
    } catch (err) {
      console.error('Failed to toggle goal:', err);
    }
  };

  const handleAddGoal = async (categoryId: number) => {
    if (!newGoalTitle.trim()) return;
    try {
      const goal = await createGoal({
        category_id: categoryId,
        title: newGoalTitle.trim(),
        tag: newGoalTag.trim() || undefined,
        description: newGoalDesc.trim() || undefined,
      });
      setCategories(cats =>
        cats.map(cat =>
          cat.id === categoryId ? { ...cat, goals: [...cat.goals, goal] } : cat
        )
      );
      setNewGoalTitle('');
      setNewGoalTag('');
      setNewGoalDesc('');
      setAddingGoalTo(null);
      refreshStats();
    } catch (err) {
      console.error('Failed to create goal:', err);
    }
  };

  const handleDeleteGoal = async (e: React.MouseEvent, goalId: number) => {
    e.stopPropagation();
    try {
      await deleteGoal(goalId);
      setCategories(cats =>
        cats.map(cat => ({
          ...cat,
          goals: cat.goals.filter(g => g.id !== goalId),
        }))
      );
      refreshStats();
    } catch (err) {
      console.error('Failed to delete goal:', err);
    }
  };

  const handleStartEdit = (goal: Goal) => {
    setEditingGoal(goal.id);
    setEditTitle(goal.title);
  };

  const handleSaveEdit = async (goalId: number) => {
    if (!editTitle.trim()) return;
    try {
      const updated = await updateGoal(goalId, { title: editTitle.trim() });
      setCategories(cats =>
        cats.map(cat => ({
          ...cat,
          goals: cat.goals.map(g => (g.id === goalId ? updated : g)),
        }))
      );
      setEditingGoal(null);
    } catch (err) {
      console.error('Failed to update goal:', err);
    }
  };

  // Category handlers
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    try {
      const category = await createCategory({
        name: newCategoryName.trim(),
        color: newCategoryColor,
        order: categories.length,
      });
      setCategories([...categories, { ...category, goals: [] }]);
      setNewCategoryName('');
      setNewCategoryColor('violet');
      setShowAddCategory(false);
    } catch (err) {
      console.error('Failed to create category:', err);
    }
  };

  const handleDeleteCategory = async (categoryId: number) => {
    if (!confirm('Delete this category and all its goals?')) return;
    try {
      await deleteCategory(categoryId);
      setCategories(cats => cats.filter(c => c.id !== categoryId));
      refreshStats();
    } catch (err) {
      console.error('Failed to delete category:', err);
    }
  };

  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading goals...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="container">
      <header>
        <div className="header-top">
          <h1>Goals // Control</h1>
          <div className="timestamp">
            <span>{formatDate(currentTime)}</span>
            <span>{formatTime(currentTime)}</span>
          </div>
        </div>
        <div className="stats-bar">
          <div className="stat">
            <span className="stat-label">Total:</span>
            <span className="stat-value">{stats.total}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Completed:</span>
            <span className="stat-value">{stats.completed}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Progress:</span>
            <span className="stat-value">{stats.percent}%</span>
          </div>
          <button className="add-category-btn" onClick={() => setShowAddCategory(true)}>
            + Category
          </button>
        </div>
      </header>

      {/* Add Category Modal */}
      {showAddCategory && (
        <div className="modal-overlay" onClick={() => setShowAddCategory(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>New Category</h3>
            <input
              type="text"
              placeholder="Category name"
              value={newCategoryName}
              onChange={e => setNewCategoryName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
              autoFocus
            />
            <div className="color-picker">
              {COLORS.map(color => (
                <button
                  key={color}
                  className={`color-btn ${color} ${newCategoryColor === color ? 'selected' : ''}`}
                  onClick={() => setNewCategoryColor(color)}
                />
              ))}
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowAddCategory(false)}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleAddCategory}>
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="goals-grid">
        {categories.map((category, index) => (
          <div key={category.id} className="category" style={{ animationDelay: `${index * 0.05}s` }}>
            <div className="category-header">
              <div className={`category-icon ${category.color}`} />
              <span className="category-title">{category.name}</span>
              <span className="category-count">
                {category.goals.length} goal{category.goals.length !== 1 ? 's' : ''}
              </span>
              <button
                className="delete-category-btn"
                onClick={() => handleDeleteCategory(category.id)}
                title="Delete category"
              >
                ×
              </button>
            </div>
            <div className="goals-list">
              {category.goals.map(goal => (
                <div
                  key={goal.id}
                  className={`goal-item ${goal.completed ? 'completed' : ''}`}
                  onDoubleClick={() => handleStartEdit(goal)}
                >
                  <div className="goal-checkbox" onClick={e => handleToggle(e, goal.id)}>
                    <svg viewBox="0 0 24 24" fill="none">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <div className="goal-content">
                    {editingGoal === goal.id ? (
                      <input
                        type="text"
                        className="edit-input"
                        value={editTitle}
                        onChange={e => setEditTitle(e.target.value)}
                        onBlur={() => handleSaveEdit(goal.id)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') handleSaveEdit(goal.id);
                          if (e.key === 'Escape') setEditingGoal(null);
                        }}
                        autoFocus
                      />
                    ) : (
                      <>
                        <div className="goal-title">{goal.title}</div>
                        <div className="goal-meta">
                          {goal.tag && (
                            <span className={`goal-tag ${category.color}`}>{goal.tag}</span>
                          )}
                          {goal.description}
                        </div>
                      </>
                    )}
                  </div>
                  <button
                    className="delete-goal-btn"
                    onClick={e => handleDeleteGoal(e, goal.id)}
                    title="Delete goal"
                  >
                    ×
                  </button>
                </div>
              ))}

              {/* Add Goal Form */}
              {addingGoalTo === category.id ? (
                <div className="add-goal-form">
                  <input
                    type="text"
                    placeholder="Goal title"
                    value={newGoalTitle}
                    onChange={e => setNewGoalTitle(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddGoal(category.id)}
                    autoFocus
                  />
                  <div className="add-goal-row">
                    <input
                      type="text"
                      placeholder="Tag (optional)"
                      value={newGoalTag}
                      onChange={e => setNewGoalTag(e.target.value)}
                    />
                    <input
                      type="text"
                      placeholder="Description (optional)"
                      value={newGoalDesc}
                      onChange={e => setNewGoalDesc(e.target.value)}
                    />
                  </div>
                  <div className="add-goal-actions">
                    <button className="btn-secondary" onClick={() => setAddingGoalTo(null)}>
                      Cancel
                    </button>
                    <button className="btn-primary" onClick={() => handleAddGoal(category.id)}>
                      Add
                    </button>
                  </div>
                </div>
              ) : (
                <button className="add-goal-btn" onClick={() => setAddingGoalTo(category.id)}>
                  + Add goal
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <footer>
        Live Oak, FL · 20 acres · <span>building infrastructure</span>
      </footer>
    </div>
  );
}

export default App;
