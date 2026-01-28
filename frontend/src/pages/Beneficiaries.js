import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  getBeneficiaries,
  addBeneficiary,
  deleteBeneficiary,
  searchUsers,
  clearSearchResults,
  clearError,
} from '../slices/beneficiarySlice';

const Beneficiaries = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [nickname, setNickname] = useState('');
  
  const dispatch = useDispatch();
  const { beneficiaries, searchResults, loading, error } = useSelector(
    (state) => state.beneficiaries
  );

  useEffect(() => {
    dispatch(getBeneficiaries());
  }, [dispatch]);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      dispatch(searchUsers(searchQuery));
    }
  };

  const handleAddBeneficiary = async () => {
    if (!selectedUser) return;

    const result = await dispatch(
      addBeneficiary({
        beneficiary_id: selectedUser.id,
        nickname: nickname || undefined,
      })
    );

    if (!result.error) {
      alert('Beneficiary added successfully!');
      setShowAddModal(false);
      setSearchQuery('');
      setSelectedUser(null);
      setNickname('');
      dispatch(clearSearchResults());
    }
  };

  const handleDelete = async (beneficiaryId) => {
    if (window.confirm('Are you sure you want to remove this beneficiary?')) {
      await dispatch(deleteBeneficiary(beneficiaryId));
    }
  };

  const closeModal = () => {
    setShowAddModal(false);
    setSearchQuery('');
    setSelectedUser(null);
    setNickname('');
    dispatch(clearSearchResults());
    dispatch(clearError());
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>My Beneficiaries</h1>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          + Add Beneficiary
        </button>
      </div>

      {beneficiaries.length === 0 && (
        <div className="empty-state">
          <p>No beneficiaries added yet</p>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            Add Your First Beneficiary
          </button>
        </div>
      )}

      <div className="beneficiaries-grid">
        {beneficiaries.map((beneficiary) => (
          <div key={beneficiary.id} className="card beneficiary-card">
            <div className="beneficiary-avatar">
              {beneficiary.beneficiary_name.charAt(0)}
            </div>
            <h3>{beneficiary.nickname || beneficiary.beneficiary_name}</h3>
            <p className="beneficiary-username">@{beneficiary.beneficiary_username}</p>
            <p className="beneficiary-email">{beneficiary.beneficiary_email}</p>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => handleDelete(beneficiary.id)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      {/* Add Beneficiary Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Beneficiary</h2>
              <button className="close-btn" onClick={closeModal}>×</button>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="modal-body">
              {!selectedUser ? (
                <>
                  <div className="search-section">
                    <div className="form-group">
                      <label>Search Users</label>
                      <div className="search-input-group">
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search by username, email, or phone"
                          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        <button className="btn btn-primary" onClick={handleSearch}>
                          Search
                        </button>
                      </div>
                    </div>
                  </div>

                  {loading && <div className="loading">Searching...</div>}

                  {searchResults.length > 0 && (
                    <div className="search-results">
                      <h3>Search Results</h3>
                      {searchResults.map((user) => (
                        <div key={user.id} className="search-result-item">
                          <div>
                            <strong>{user.name}</strong>
                            <p>@{user.username} - {user.email}</p>
                          </div>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setSelectedUser(user)}
                          >
                            Select
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="selected-user-section">
                  <h3>Selected User</h3>
                  <div className="selected-user-card">
                    <strong>{selectedUser.name}</strong>
                    <p>@{selectedUser.username}</p>
                    <button
                      className="btn btn-link"
                      onClick={() => setSelectedUser(null)}
                    >
                      Change
                    </button>
                  </div>

                  <div className="form-group">
                    <label>Nickname (Optional)</label>
                    <input
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="e.g., Mom, John, etc."
                    />
                  </div>

                  <div className="modal-actions">
                    <button
                      className="btn btn-primary"
                      onClick={handleAddBeneficiary}
                      disabled={loading}
                    >
                      {loading ? 'Adding...' : 'Add Beneficiary'}
                    </button>
                    <button className="btn btn-secondary" onClick={closeModal}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Beneficiaries;
