import React, { useState, useEffect } from 'react';
import './ExpenseSummary.css';

const ExpenseSummary = ({ expenses, filter, setFilter }) => {
  const [budget, setBudget] = useState(0);
  const [showBudgetInput, setShowBudgetInput] = useState(false);
  const [tempBudget, setTempBudget] = useState('');

  const categories = [
    { id: 'food', name: 'Food', icon: '🍕' },
    { id: 'grocery', name: 'Grocery', icon: '🛒' },
    { id: 'vehicle', name: 'Vehicle', icon: '🚗' },
    { id: 'medical', name: 'Medical', icon: '🏥' },
    { id: 'shopping', name: 'Shopping', icon: '🛍️' },
    { id: 'bills', name: 'Bills', icon: '📄' },
    { id: 'other', name: 'Other', icon: '📝' }
  ];

  // Load budget from localStorage
  useEffect(() => {
    const savedBudget = localStorage.getItem('kanakku_budget');
    if (savedBudget) {
      setBudget(parseFloat(savedBudget));
    }
  }, []);

  // Save budget to localStorage
  const saveBudget = (newBudget) => {
    const budgetValue = parseFloat(newBudget);
    if (!isNaN(budgetValue) && budgetValue >= 0) {
      setBudget(budgetValue);
      localStorage.setItem('kanakku_budget', budgetValue.toString());
      setShowBudgetInput(false);
      setTempBudget('');
    }
  };

  const handleBudgetSubmit = (e) => {
    e.preventDefault();
    saveBudget(tempBudget);
  };

  const getCategoryTotal = (category) => {
    return expenses
      .filter(expense => expense.category === category)
      .reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
  };

  const getCategoryCount = (category) => {
    return expenses.filter(expense => expense.category === category).length;
  };

  const totalExpenses = expenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
  const remainingBudget = budget - totalExpenses;
  const budgetUsagePercentage = budget > 0 ? (totalExpenses / budget) * 100 : 0;
  const isOverBudget = remainingBudget < 0;

  return (
    <div className="expense-summary">
      <div className="total-card">
        <div className="total-header">
          <h2>Total Expenses</h2>
          <div className="budget-controls">
            {budget > 0 && (
              <button
                className="edit-budget-btn"
                onClick={() => setShowBudgetInput(true)}
                title="Edit Budget"
              >
                ✏️
              </button>
            )}
            {!showBudgetInput && budget === 0 && (
              <button
                className="set-budget-btn"
                onClick={() => setShowBudgetInput(true)}
              >
                Set Budget
              </button>
            )}
          </div>
        </div>
        
        <div className="total-amount">₹{totalExpenses.toFixed(2)}</div>
        <div className="total-count">{expenses.length} transactions</div>

        {/* Budget Section */}
        {budget > 0 && (
          <div className="budget-section">
            <div className="budget-info">
              <div className="budget-item">
                <span className="budget-label">Budget:</span>
                <span className="budget-value">₹{budget.toFixed(2)}</span>
              </div>
              <div className="budget-item">
                <span className="budget-label">Remaining:</span>
                <span className={`budget-value ${isOverBudget ? 'over-budget' : ''}`}>
                  ₹{remainingBudget.toFixed(2)}
                </span>
              </div>
            </div>
            
            <div className="budget-progress">
              <div className="progress-bar">
                <div 
                  className={`progress-fill ${isOverBudget ? 'over-budget' : ''}`}
                  style={{ width: `${Math.min(budgetUsagePercentage, 100)}%` }}
                ></div>
              </div>
              <div className="progress-text">
                {budgetUsagePercentage.toFixed(1)}% used
                {isOverBudget && <span className="over-budget-text"> (Over budget!)</span>}
              </div>
            </div>
          </div>
        )}

        {/* Budget Input */}
        {showBudgetInput && (
          <form className="budget-input-form" onSubmit={handleBudgetSubmit}>
            <div className="budget-input-group">
              <label htmlFor="budget-input">Monthly Budget (₹):</label>
              <input
                id="budget-input"
                type="number"
                value={tempBudget}
                onChange={(e) => setTempBudget(e.target.value)}
                placeholder="Enter your budget"
                min="0"
                step="0.01"
                autoFocus
              />
            </div>
            <div className="budget-input-actions">
              <button type="submit" className="save-budget-btn">
                Save
              </button>
              <button 
                type="button" 
                className="cancel-budget-btn"
                onClick={() => {
                  setShowBudgetInput(false);
                  setTempBudget('');
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="category-filters">
        {categories.map((category) => {
          const total = getCategoryTotal(category.id);
          const count = getCategoryCount(category.id);
          const isActive = filter === category.id;
          
          return (
            <button
              key={category.id}
              className={`category-filter ${isActive ? 'active' : ''}`}
              onClick={() => setFilter(category.id)}
            >
              <span className="category-icon">{category.icon}</span>
              <span className="category-name">{category.name}</span>
              <div className="category-details">
                <span className="category-amount">₹{total.toFixed(2)}</span>
                <span className="category-count">{count} items</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ExpenseSummary;
