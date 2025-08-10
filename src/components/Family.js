import React, { useState, useEffect } from 'react';
import './Family.css';

const Family = ({ onPageChange }) => {
  const [group, setGroup] = useState(null);
  const [groupName, setGroupName] = useState('');
  const [groupId, setGroupId] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showJoinForm, setShowJoinForm] = useState(false);

  useEffect(() => {
    const savedGroup = localStorage.getItem('kanakku_group');
    if (savedGroup) {
      setGroup(JSON.parse(savedGroup));
    }
  }, []);

  const generateGroupId = () => {
    return Math.random().toString(36).substring(2, 8);
  };

  const createGroup = () => {
    if (groupName.trim() === '') {
      alert('Please enter a group name.');
      return;
    }
    const newGroup = {
      name: groupName,
      id: generateGroupId(),
    };
    localStorage.setItem('kanakku_group', JSON.stringify(newGroup));
    setGroup(newGroup);
    setGroupName('');
    setShowCreateForm(false);
  };

  const joinGroup = () => {
    if (groupId.trim() === '') {
      alert('Please enter a group ID.');
      return;
    }
    const newGroup = {
      name: 'Joined Group',
      id: groupId,
    };
    localStorage.setItem('kanakku_group', JSON.stringify(newGroup));
    setGroup(newGroup);
    setGroupId('');
    setShowJoinForm(false);
  };

  const leaveGroup = () => {
    if (window.confirm('Are you sure you want to leave the group?')) {
      localStorage.removeItem('kanakku_group');
      setGroup(null);
    }
  };

  return (
    <div>
      <button className="action-btn back-btn" onClick={() => onPageChange('home')}>Back to Home</button>
      <h2>Family Management</h2>
      {group ? (
        <div className="family-form-container">
          <h3>Welcome to {group.name}!</h3>
          <p>Your Group ID is: <strong>{group.id}</strong></p>
          <p>Share this ID with your family members to let them join.</p>
          <button className="action-btn" onClick={leaveGroup}>Leave Group</button>
        </div>
      ) : (
        <div>
          {!showCreateForm && !showJoinForm && (
            <div className="action-buttons">
              <button className="add-expense-btn" onClick={() => { setShowCreateForm(true); setShowJoinForm(false); }}>Create a New Group</button>
              <button className="add-expense-btn" onClick={() => { setShowJoinForm(true); setShowCreateForm(false); }}>Join an Existing Group</button>
            </div>
          )}

          {showCreateForm && (
            <div className="family-form-container">
              <form className="family-form" onSubmit={(e) => { e.preventDefault(); createGroup(); }}>
                <h4>Create a New Group</h4>
                <input
                  className="family-form-input"
                  type="text"
                  placeholder="Enter Group Name"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                />
                <div className="family-form-actions">
                  <button type="submit" className="action-btn">Create Group</button>
                  <button type="button" className="action-btn" onClick={() => setShowCreateForm(false)}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          {showJoinForm && (
            <div className="family-form-container">
              <form className="family-form" onSubmit={(e) => { e.preventDefault(); joinGroup(); }}>
                <h4>Join an Existing Group</h4>
                <input
                  className="family-form-input"
                  type="text"
                  placeholder="Enter Group ID"
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                />
                <div className="family-form-actions">
                  <button type="submit" className="action-btn">Join Group</button>
                  <button type="button" className="action-btn" onClick={() => setShowJoinForm(false)}>Cancel</button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Family;