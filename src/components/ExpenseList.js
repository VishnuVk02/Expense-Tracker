import React from 'react';
import './ExpenseList.css';

const ExpenseList = ({ expenses, onDeleteExpense }) => {
  const getCategoryIcon = (category) => {
    const icons = {
      food: '🍕',
      grocery: '🛒',
      vehicle: '🚗',
      medical: '🏥',
      shopping: '🛍️',
      bills: '📄',
      other: '📝'
    };
    return icons[category] || '📝';
  };

  const getCategoryName = (category) => {
    const names = {
      food: 'Food',
      grocery: 'Grocery',
      vehicle: 'Vehicle',
      medical: 'Medical',
      shopping: 'Shopping',
      bills: 'Bills',
      other: 'Other'
    };
    return names[category] || 'Other';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short'
      });
    }
  };

  const parseDescription = (description) => {
    // Check if description contains sub-category in parentheses
    const subCategoryMatch = description.match(/\(([^)]+)\)$/);
    if (subCategoryMatch) {
      const mainDescription = description.replace(/\s*\([^)]+\)$/, '');
      const subCategory = subCategoryMatch[1];
      return { mainDescription, subCategory };
    }
    return { mainDescription: description, subCategory: null };
  };

  if (expenses.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">💰</div>
        <h3>No expenses yet</h3>
        <p>Start tracking your expenses by adding your first one!</p>
      </div>
    );
  }

  return (
    <div className="expense-list">
      {expenses.map(expense => {
        const { mainDescription, subCategory } = parseDescription(expense.description);
        
        return (
          <div key={expense.id} className="expense-card">
            <div className="expense-info">
              <div className="expense-icon">
                {getCategoryIcon(expense.category)}
              </div>
              <div className="expense-details">
                <div className="expense-description">{mainDescription}</div>
                <div className="expense-meta">
                  <span className="expense-category">{getCategoryName(expense.category)}</span>
                  {subCategory && (
                    <span className="expense-subcategory">{subCategory}</span>
                  )}
                  <span className="expense-date">{formatDate(expense.date)}</span>
                </div>
              </div>
            </div>
            <div className="expense-amount">
              <span className="amount">₹{parseFloat(expense.amount).toFixed(2)}</span>
              <button
                className="delete-btn"
                onClick={() => onDeleteExpense(expense.id)}
                aria-label="Delete expense"
              >
                🗑️
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ExpenseList;
