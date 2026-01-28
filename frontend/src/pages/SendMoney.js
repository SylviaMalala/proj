import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { sendMoney, clearError } from '../slices/transactionSlice';
import { getBeneficiaries } from '../slices/beneficiarySlice';
import { getWallet } from '../slices/walletSlice';

const SendMoney = () => {
  const [formData, setFormData] = useState({
    receiver_id: '',
    amount: '',
    description: '',
  });
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.transactions);
  const { beneficiaries } = useSelector((state) => state.beneficiaries);
  const { wallet } = useSelector((state) => state.wallet);

  useEffect(() => {
    dispatch(getBeneficiaries());
    dispatch(getWallet());
  }, [dispatch]);

  const calculateFee = (amount) => {
    const fee = parseFloat(amount) * 0.01;
    return Math.max(fee, 0.50).toFixed(2);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (parseFloat(formData.amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    const result = await dispatch(sendMoney({
      receiver_id: parseInt(formData.receiver_id),
      amount: parseFloat(formData.amount),
      description: formData.description,
    }));
    
    if (!result.error) {
      alert('Money sent successfully!');
      navigate('/transactions');
    }
  };

  React.useEffect(() => {
    return () => dispatch(clearError());
  }, [dispatch]);

  const fee = formData.amount ? calculateFee(formData.amount) : '0.00';
  const total = formData.amount ? (parseFloat(formData.amount) + parseFloat(fee)).toFixed(2) : '0.00';

  return (
    <div className="page-container">
      <div className="card form-card">
        <h2>Send Money</h2>
        <p className="subtitle">Transfer money to a beneficiary</p>
        
        {wallet && (
          <div className="balance-info">
            Available Balance: <strong>${wallet.balance}</strong>
          </div>
        )}
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="receiver_id">Select Beneficiary</label>
            <select
              id="receiver_id"
              name="receiver_id"
              value={formData.receiver_id}
              onChange={handleChange}
              required
            >
              <option value="">-- Choose a beneficiary --</option>
              {beneficiaries.map((beneficiary) => (
                <option key={beneficiary.id} value={beneficiary.beneficiary_id}>
                  {beneficiary.nickname || beneficiary.beneficiary_name} ({beneficiary.beneficiary_username})
                </option>
              ))}
            </select>
            {beneficiaries.length === 0 && (
              <small>No beneficiaries found. <a href="/beneficiaries">Add one first</a></small>
            )}
          </div>
          
          <div className="form-group">
            <label htmlFor="amount">Amount (USD)</label>
            <input
              type="number"
              id="amount"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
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
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="e.g., Payment for services"
            />
          </div>
          
          {formData.amount && (
            <div className="transaction-details">
              <div className="detail-row">
                <span>Amount:</span>
                <strong>${formData.amount}</strong>
              </div>
              <div className="detail-row">
                <span>Transaction Fee (1%):</span>
                <strong>${fee}</strong>
              </div>
              <div className="detail-row total">
                <span>Total:</span>
                <strong>${total}</strong>
              </div>
            </div>
          )}
          
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading || beneficiaries.length === 0}>
              {loading ? 'Sending...' : 'Send Money'}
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

export default SendMoney;
