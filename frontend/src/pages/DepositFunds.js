import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { depositFunds, clearError } from '../slices/walletSlice';

const DepositFunds = () => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.wallet);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    const result = await dispatch(depositFunds({ amount: parseFloat(amount), description }));
    
    if (!result.error) {
      alert('Funds deposited successfully!');
      navigate('/dashboard');
    }
  };

  React.useEffect(() => {
    return () => dispatch(clearError());
  }, [dispatch]);

  return (
    <div className="page-container">
      <div className="card form-card">
        <h2>Add Funds to Wallet</h2>
        <p className="subtitle">Deposit money into your wallet</p>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="amount">Amount (USD)</label>
            <input
              type="number"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0.01"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="description">Description (Optional)</label>
            <input
              type="text"
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Monthly deposit"
            />
          </div>
          
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Processing...' : 'Deposit Funds'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DepositFunds;
