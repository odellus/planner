import { useEffect, useState } from 'react';
import type { Category, Stats } from './types';
import { fetchCategories, fetchStats, toggleGoal, seedDatabase } from './api';

function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, completed: 0, percent: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Load data
  useEffect(() => {
    async function loadData() {
      try {
        // Seed database if empty
        await seedDatabase();

        const [cats, st] = await Promise.all([
          fetchCategories(),
          fetchStats()
        ]);
        setCategories(cats);
        setStats(st);
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleToggle = async (goalId: number) => {
    try {
      const updatedGoal = await toggleGoal(goalId);

      // Update local state
      setCategories(cats =>
        cats.map(cat => ({
          ...cat,
          goals: cat.goals.map(g =>
            g.id === goalId ? updatedGoal : g
          )
        }))
      );

      // Update stats
      const newStats = await fetchStats();
      setStats(newStats);
    } catch (err) {
      console.error('Failed to toggle goal:', err);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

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
        </div>
      </header>

      <div className="goals-grid">
        {categories.map((category, index) => (
          <div
            key={category.id}
            className="category"
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div className="category-header">
              <div className={`category-icon ${category.color}`} />
              <span className="category-title">{category.name}</span>
              <span className="category-count">
                {category.goals.length} goal{category.goals.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="goals-list">
              {category.goals.map(goal => (
                <div
                  key={goal.id}
                  className={`goal-item ${goal.completed ? 'completed' : ''}`}
                  onClick={() => handleToggle(goal.id)}
                >
                  <div className="goal-checkbox">
                    <svg viewBox="0 0 24 24" fill="none">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <div className="goal-content">
                    <div className="goal-title">{goal.title}</div>
                    <div className="goal-meta">
                      {goal.tag && (
                        <span className={`goal-tag ${category.color}`}>
                          {goal.tag}
                        </span>
                      )}
                      {goal.description}
                    </div>
                  </div>
                </div>
              ))}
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
