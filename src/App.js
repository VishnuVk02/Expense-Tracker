import React, { useState, useEffect } from 'react';
import './App.css';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import ExpenseSummary from './components/ExpenseSummary';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Analytics from './components/Analytics';
import Family from './components/Family';

function App() {
  const [expenses, setExpenses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('food');
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');
  const [group, setGroup] = useState(null);
  const [expensesKey, setExpensesKey] = useState('expenses');

  const today = new Date();
  const currentMonth = today.toISOString().substring(0, 7); // YYYY-MM

  useEffect(() => {
    const savedGroup = localStorage.getItem('kanakku_group');
    if (savedGroup) {
      const parsedGroup = JSON.parse(savedGroup);
      setGroup(parsedGroup);
      setExpensesKey(`expenses_${parsedGroup.id}`);
    } else {
      setGroup(null);
      setExpensesKey('expenses');
    }
  }, [currentPage]); // Re-check when page changes, especially after visiting the Family page

  // Load expenses from localStorage on component mount
  useEffect(() => {
    try {
      const savedExpenses = localStorage.getItem(expensesKey);
      if (savedExpenses) {
        const parsedExpenses = JSON.parse(savedExpenses);
        // Validate that it's an array
        if (Array.isArray(parsedExpenses)) {
          setExpenses(parsedExpenses);
        } else {
          console.warn('Invalid expenses data found, starting fresh');
          setExpenses([]);
        }
      }
    } catch (error) {
      console.error('Error loading expenses from localStorage:', error);
      setExpenses([]);
    } finally {
      setIsLoading(false);
    }
  }, [expensesKey]);

  // Save expenses to localStorage whenever expenses change
  useEffect(() => {
    if (!isLoading) {
      try {
        localStorage.setItem(expensesKey, JSON.stringify(expenses));
        // Also save a backup with timestamp
        const backup = {
          data: expenses,
          timestamp: new Date().toISOString(),
          version: '1.0'
        };
        localStorage.setItem('expenses_backup', JSON.stringify(backup));
      } catch (error) {
        console.error('Error saving expenses to localStorage:', error);
        // Try to save with reduced data if storage is full
        try {
          const reducedExpenses = expenses.slice(-50); // Keep last 50 expenses
          localStorage.setItem('expenses', JSON.stringify(reducedExpenses));
        } catch (secondError) {
          console.error('Failed to save even reduced data:', secondError);
        }
      }
    }
  }, [expenses, isLoading, expensesKey]);

  const addExpense = (expense) => {
    const newExpense = {
      ...expense,
      id: Date.now(),
      date: new Date().toISOString().split('T')[0]
    };
    setExpenses([newExpense, ...expenses]);
    setShowForm(false);
  };

  const deleteExpense = (id) => {
    const expenseToDelete = expenses.find(expense => expense.id === id);
    if (expenseToDelete && expenseToDelete.date.startsWith(currentMonth)) {
      setExpenses(expenses.filter(expense => expense.id !== id));
    } else {
      alert('You can only delete expenses from the current month.');
    }
  };

  const clearAllExpenses = () => {
    if (window.confirm('Are you sure you want to delete all expenses? This action cannot be undone.')) {
      setExpenses([]);
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(expenses, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `expenses_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedExpenses = JSON.parse(e.target.result);
          if (Array.isArray(importedExpenses)) {
            setExpenses(importedExpenses);
            alert('Data imported successfully!');
          } else {
            alert('Invalid file format. Please select a valid JSON file.');
          }
        } catch (error) {
          alert('Error reading file. Please check the file format.');
        }
      };
      reader.readAsText(file);
    }
  };

  const handlePageChange = (pageId) => {
    setCurrentPage(pageId);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const filteredExpenses = expenses.filter(expense => expense.category === filter);

  const totalExpenses = expenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);

  if (isLoading) {
    return (
      <div className="App">
        <Header onMenuClick={toggleSidebar} />
        <div className="container">
          <div className="loading">
            <div className="loading-spinner">📊</div>
            <p>Loading your expenses...</p>
          </div>
        </div>
      </div>
    );
  }

  const renderPageContent = () => {
    switch (currentPage) {
      case 'analytics':
        return <Analytics expenses={expenses} />;
      case 'family':
        return <Family onPageChange={handlePageChange} />;
      case 'home':
      default:
        const today = new Date();
        const currentMonth = today.toISOString().substring(0, 7); // YYYY-MM

        const currentMonthExpenses = expenses.filter(expense =>
          expense.date.startsWith(currentMonth)
        );

        return (
          <>
                               <ExpenseSummary
                     expenses={currentMonthExpenses}
                     filter={filter}
                     setFilter={setFilter}
                   />
            
            {showForm ? (
              <ExpenseForm 
                onAddExpense={addExpense} 
                onCancel={() => setShowForm(false)}
              />
            ) : (
              <div className="action-buttons">
                <button 
                  className="add-expense-btn"
                  onClick={() => setShowForm(true)}
                >
                  + Add Expense
                </button>
                
                {currentMonthExpenses.length > 0 && (
                  <div className="data-actions">
                    <button 
                      className="action-btn export-btn"
                      onClick={exportData}
                      title="Export your expenses data"
                    >
                      📤 Export
                    </button>
                    <label className="action-btn import-btn" title="Import expenses data">
                      📥 Import
                      <input
                        type="file"
                        accept=".json"
                        onChange={importData}
                        style={{ display: 'none' }}
                      />
                    </label>
                    <button 
                      className="action-btn clear-btn"
                      onClick={clearAllExpenses}
                      title="Clear all expenses"
                    >
                      🗑️ Clear All
                    </button>
                  </div>
                )}
              </div>
            )}
            
            <ExpenseList 
              expenses={currentMonthExpenses} 
              onDeleteExpense={deleteExpense}
            />
          </>
        );
    }
  };

  return (
    <div className="App">
      <Sidebar 
        isOpen={sidebarOpen}
        onClose={closeSidebar}
        currentPage={currentPage}
        onPageChange={handlePageChange}
      />
      
      <Header onMenuClick={toggleSidebar} />
      
      <div className="container">
        {renderPageContent()}
      </div>
    </div>
  );
}

export default App;
