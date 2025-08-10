import React, { useState } from 'react';
import './ExpenseForm.css';

const ExpenseForm = ({ onAddExpense, onCancel }) => {
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: 'food',
    subCategory: ''
  });

  const [showSubCategoryInput, setShowSubCategoryInput] = useState(false);

  const categories = [
    { id: 'food', name: 'Food', icon: '🍕' },
    { id: 'grocery', name: 'Grocery', icon: '🛒' },
    { id: 'vehicle', name: 'Vehicle', icon: '🚗' },
    { id: 'medical', name: 'Medical', icon: '🏥' },
    { id: 'shopping', name: 'Shopping', icon: '🛍️' },
    { id: 'bills', name: 'Bills', icon: '📄' },
    { id: 'other', name: 'Other', icon: '📝' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.description.trim() || !formData.amount.trim()) {
      alert('Please fill in all fields');
      return;
    }
    
    if (parseFloat(formData.amount) <= 0) {
      alert('Amount must be greater than 0');
      return;
    }

    // Add sub-category to description if it exists
    const finalDescription = formData.subCategory.trim() 
      ? `${formData.description} (${formData.subCategory})`
      : formData.description;

    onAddExpense({
      ...formData,
      description: finalDescription
    });
    
    setFormData({ description: '', amount: '', category: 'food', subCategory: '' });
    setShowSubCategoryInput(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCategoryChange = (categoryId) => {
    setFormData(prev => ({ 
      ...prev, 
      category: categoryId,
      subCategory: '' // Reset sub-category when main category changes
    }));
    setShowSubCategoryInput(categoryId === 'food' || categoryId === 'other');
  };

  return (
    <div className="expense-form-overlay">
      <div className="expense-form-container">
        <div className="form-header">
          <h2>Add New Expense</h2>
          <button className="close-btn" onClick={onCancel}>×</button>
        </div>
        
        <form onSubmit={handleSubmit} className="expense-form">
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <input
              type="text"
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="What did you spend on?"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="amount">Amount (₹)</label>
            <input
              type="number"
              id="amount"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <div className="category-grid">
              {categories.map(category => (
                <button
                  key={category.id}
                  type="button"
                  className={`category-option ${formData.category === category.id ? 'selected' : ''}`}
                  onClick={() => handleCategoryChange(category.id)}
                >
                  <span className="category-icon">{category.icon}</span>
                  <span className="category-name">{category.name}</span>
                </button>
              ))}
            </div>
          </div>

          {showSubCategoryInput && (
            <div className="form-group">
              <label htmlFor="subCategory">
                {formData.category === 'food' ? 'Food Type' : 'Sub Category'}
              </label>
              <input
                type="text"
                id="subCategory"
                name="subCategory"
                value={formData.subCategory}
                onChange={handleChange}
                placeholder={formData.category === 'food' ? 'e.g., Lunch, Dinner, Snacks' : 'e.g., Personal, Work, Gift'}
              />
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              Add Expense
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExpenseForm;
