import React, { useState, useEffect, useCallback } from 'react';
import './Analytics.css';

const Analytics = ({ expenses }) => {
  const [selectedChart, setSelectedChart] = useState('pie');
  const [selectedMonth, setSelectedMonth] = useState(''); // YYYY-MM format
  const [availableMonths, setAvailableMonths] = useState([]);
  const [chartImage, setChartImage] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);
  const [budget, setBudget] = useState(0);

  const API_BASE_URL = '/api';

  // Load budget from localStorage
  useEffect(() => {
    const savedBudget = localStorage.getItem('kanakku_budget');
    if (savedBudget) {
      setBudget(parseFloat(savedBudget));
    }
  }, []);

  // Determine available months and set initial selected month
  useEffect(() => {
    const months = [...new Set(expenses.map(expense => expense.date.substring(0, 7)))].sort().reverse();
    setAvailableMonths(months);
    if (months.length > 0 && !selectedMonth) {
      setSelectedMonth(months[0]); // Set to the latest month by default
    }
  }, [expenses, selectedMonth]);

  const filteredExpenses = expenses.filter(expense => 
    selectedMonth ? expense.date.startsWith(selectedMonth) : true
  );

  const fetchChart = useCallback(async (chartType) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/charts/${chartType}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ expenses: filteredExpenses }),
      });

      const data = await response.json();
      
      if (data.success) {
        setChartImage(data.chart);
        setChartData(data.data);
      } else {
        setError(data.error || 'Failed to generate chart');
      }
    } catch (err) {
      setError('Failed to connect to chart server. Make sure the Python backend is running.');
      console.error('Chart generation error:', err);
    } finally {
      setLoading(false);
    }
  }, [filteredExpenses]);

  const fetchSummary = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/analytics/summary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ expenses: filteredExpenses, budget }),
      });

      const data = await response.json();
      
      if (data.success) {
        setSummary(data.summary);
      }
    } catch (err) {
      console.error('Summary fetch error:', err);
    }
  }, [filteredExpenses, budget]);

  useEffect(() => {
    if (filteredExpenses.length > 0) {
      fetchChart(selectedChart);
      fetchSummary();
    } else {
      // Clear chart and summary if no filtered expenses
      setChartImage(null);
      setChartData(null);
      setSummary(null);
    }
  }, [filteredExpenses, selectedChart, selectedMonth, fetchChart, fetchSummary]);

  const handleChartToggle = (chartType) => {
    setSelectedChart(chartType);
  };

  const categories = [
    { id: 'food', name: 'Food', icon: '🍕', color: '#FF6B6B' },
    { id: 'grocery', name: 'Grocery', icon: '🛒', color: '#4ECDC4' },
    { id: 'vehicle', name: 'Vehicle', icon: '🚗', color: '#45B7D1' },
    { id: 'medical', name: 'Medical', icon: '🏥', color: '#96CEB4' },
    { id: 'shopping', name: 'Shopping', icon: '🛍️', color: '#FFEAA7' },
    { id: 'bills', name: 'Bills', icon: '📄', color: '#DDA0DD' },
    { id: 'other', name: 'Other', icon: '📝', color: '#F8BBD9' }
  ];

  const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
  const remainingBudget = budget - totalExpenses;
  const budgetUsagePercentage = budget > 0 ? (totalExpenses / budget) * 100 : 0;
  const isOverBudget = remainingBudget < 0;

  const renderChart = () => {
    if (loading) {
      return (
        <div className="chart-loading">
          <div className="loading-spinner">📊</div>
          <p>Generating chart...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="chart-error">
          <div className="error-icon">⚠️</div>
          <p>{error}</p>
          <button 
            className="retry-btn"
            onClick={() => fetchChart(selectedChart)}
          >
            Retry
          </button>
        </div>
      );
    }

    if (!chartImage) {
      return (
        <div className="chart-empty">
          <div className="empty-icon">📊</div>
          <p>No expense data available</p>
        </div>
      );
    }

    return (
      <div className="chart-display">
        <img 
          src={chartImage} 
          alt={`${selectedChart} chart`}
          className="chart-image"
        />
        {chartData && (
          <div className="chart-info">
            <div className="chart-total">
              Total: ₹{chartData.total?.toFixed(2) || totalExpenses.toFixed(2)}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="analytics">
      <div className="analytics-header">
        <h2 className="analytics-title">📊 Expense Analytics</h2>
        <p className="analytics-subtitle">Visualize your spending patterns with Python-generated charts</p>
      </div>

      <div className="analytics-controls">
        <div className="chart-toggle">
          <button
            className={`toggle-btn ${selectedChart === 'pie' ? 'active' : ''}`}
            onClick={() => handleChartToggle('pie')}
            disabled={loading}
          >
            🥧 Pie Chart
          </button>
          <button
            className={`toggle-btn ${selectedChart === 'bar' ? 'active' : ''}`}
            onClick={() => handleChartToggle('bar')}
            disabled={loading}
          >
            📊 Bar Chart
          </button>
        </div>
        <div className="month-selector">
          <label htmlFor="month-select">Select Month:</label>
          <select
            id="month-select"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            disabled={loading || availableMonths.length === 0}
          >
            {availableMonths.length === 0 ? (
              <option value="">No months available</option>
            ) : (
              availableMonths.map(month => (
                <option key={month} value={month}>
                  {new Date(month + '-01').toLocaleString('en-US', { year: 'numeric', month: 'long' })}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      <div className="analytics-summary">
        <div className="summary-card">
          <div className="summary-icon">💰</div>
          <div className="summary-info">
            <div className="summary-value">₹{totalExpenses.toFixed(2)}</div>
            <div className="summary-label">Total Expenses</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon">📅</div>
          <div className="summary-info">
            <div className="summary-value">{filteredExpenses.length}</div>
            <div className="summary-label">Total Transactions</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon">📊</div>
          <div className="summary-info">
            <div className="summary-value">
              {summary?.categories_used || categories.filter(cat => 
                filteredExpenses.some(exp => exp.category === cat.id)
              ).length}
            </div>
            <div className="summary-label">Categories Used</div>
          </div>
        </div>
        {budget > 0 && (
          <div className="summary-card budget-summary">
            <div className="summary-icon">🎯</div>
            <div className="summary-info">
              <div className={`summary-value ${isOverBudget ? 'over-budget' : ''}`}>
                ₹{remainingBudget.toFixed(2)}
              </div>
              <div className="summary-label">Budget Remaining</div>
              <div className="budget-percentage">
                {budgetUsagePercentage.toFixed(1)}% used
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Budget Progress Section */}
      {budget > 0 && (
        <div className="budget-analytics">
          <div className="budget-header">
            <h3>🎯 Budget Analysis</h3>
            <div className="budget-status">
              {isOverBudget ? (
                <span className="status-over">Over Budget</span>
              ) : (
                <span className="status-good">Within Budget</span>
              )}
            </div>
          </div>
          
          <div className="budget-details">
            <div className="budget-item">
              <span className="budget-label">Monthly Budget:</span>
              <span className="budget-value">₹{budget.toFixed(2)}</span>
            </div>
            <div className="budget-item">
              <span className="budget-label">Total Spent:</span>
              <span className="budget-value">₹{totalExpenses.toFixed(2)}</span>
            </div>
            <div className="budget-item">
              <span className="budget-label">Remaining:</span>
              <span className={`budget-value ${isOverBudget ? 'over-budget' : ''}`}>
                ₹{remainingBudget.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="budget-progress-container">
            <div className="progress-bar">
              <div 
                className={`progress-fill ${isOverBudget ? 'over-budget' : ''}`}
                style={{ width: `${Math.min(budgetUsagePercentage, 100)}%` }}
              ></div>
            </div>
            <div className="progress-labels">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
              {budgetUsagePercentage > 100 && (
                <span className="over-budget-label">{budgetUsagePercentage.toFixed(1)}%</span>
              )}
            </div>
          </div>

          <div className="budget-insights">
            {isOverBudget ? (
              <div className="insight-warning">
                <span className="warning-icon">⚠️</span>
                <span>You are ₹{Math.abs(remainingBudget).toFixed(2)} over your budget!</span>
              </div>
            ) : budgetUsagePercentage > 80 ? (
              <div className="insight-warning">
                <span className="warning-icon">⚠️</span>
                <span>You've used {budgetUsagePercentage.toFixed(1)}% of your budget. Be careful!</span>
              </div>
            ) : (
              <div className="insight-good">
                <span className="good-icon">✅</span>
                <span>Great! You still have ₹{remainingBudget.toFixed(2)} remaining.</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="chart-container">
        {renderChart()}
      </div>

      {summary?.top_categories && summary.top_categories.length > 0 && (
        <div className="analytics-insights">
          <h3 className="insights-title">💡 Insights</h3>
          <div className="insights-grid">
            {summary.top_categories.map((category, index) => (
              <div key={category.category} className="insight-card">
                <div className="insight-rank">#{index + 1}</div>
                <div className="insight-icon">
                  {categories.find(cat => cat.id === category.category)?.icon || '📝'}
                </div>
                <div className="insight-info">
                  <div className="insight-category">
                    {categories.find(cat => cat.id === category.category)?.name || category.category}
                  </div>
                  <div className="insight-amount">₹{category.amount.toFixed(2)}</div>
                  <div className="insight-percentage">{category.percentage.toFixed(1)}% of total</div>
                  {budget > 0 && (
                    <div className="budget-impact">
                      {((category.amount / budget) * 100).toFixed(1)}% of budget
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="backend-info">
        <div className="info-card">
          <h4>🔧 Backend Information</h4>
          <p>Charts are generated using Python with:</p>
          <ul>
            <li>📊 <strong>Matplotlib</strong> - For static chart generation</li>
            <li>📈 <strong>Plotly</strong> - For interactive charts (available)</li>
            <li>🐍 <strong>Flask</strong> - REST API server</li>
            <li>📊 <strong>Pandas</strong> - Data processing</li>
          </ul>
          <div className="setup-instructions">
            <h5>🚀 Setup Instructions:</h5>
            <ol>
              <li>Navigate to <code>backend/</code> directory</li>
              <li>Install dependencies: <code>pip install -r requirements.txt</code></li>
              <li>Run the server: <code>python app.py</code></li>
              <li>Server will start on <code>http://localhost:5000</code></li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
