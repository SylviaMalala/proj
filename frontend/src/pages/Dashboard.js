import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getWallet, getAnalytics } from '../slices/walletSlice';
import { getTransactionSummary } from '../slices/transactionSlice';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { wallet, analytics } = useSelector((state) => state.wallet);
  const { summary } = useSelector((state) => state.transactions);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getWallet());
    dispatch(getAnalytics());
    dispatch(getTransactionSummary());
  }, [dispatch]);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.first_name}!</h1>
        <p>Manage your finances with ease</p>
      </div>

      <div className="dashboard-grid">
        {/* Wallet Card */}
        <div className="card wallet-card">
          <h2>Your Wallet</h2>
          <div className="wallet-balance">
            <span className="currency">{wallet?.currency || 'USD'}</span>
            <span className="amount">${wallet?.balance || '0.00'}</span>
          </div>
          <div className="wallet-actions">
            <Link to="/deposit" className="btn btn-primary">
              Add Funds
            </Link>
            <Link to="/send-money" className="btn btn-secondary">
              Send Money
            </Link>
          </div>
        </div>

        {/* Analytics Cards */}
        {analytics && (
          <>
            <div className="card stats-card">
              <h3>Total Sent</h3>
              <p className="stats-value">${analytics.total_sent}</p>
              <span className="stats-label">{analytics.sent_count} transactions</span>
            </div>

            <div className="card stats-card">
              <h3>Total Received</h3>
              <p className="stats-value">${analytics.total_received}</p>
              <span className="stats-label">{analytics.received_count} transactions</span>
            </div>

            <div className="card stats-card">
              <h3>Total Deposited</h3>
              <p className="stats-value">${analytics.total_deposited}</p>
              <span className="stats-label">{analytics.deposit_count} deposits</span>
            </div>
          </>
        )}

        {/* Transaction Summary */}
        {summary && (
          <div className="card transaction-summary-card">
            <h2>Transaction Summary</h2>
            <div className="summary-item">
              <span>Total Fees Paid:</span>
              <strong>${summary.total_fees_paid}</strong>
            </div>
            <div className="summary-item">
              <span>Sent Count:</span>
              <strong>{summary.sent_count}</strong>
            </div>
            <div className="summary-item">
              <span>Received Count:</span>
              <strong>{summary.received_count}</strong>
            </div>
            <Link to="/transactions" className="btn btn-link">
              View All Transactions →
            </Link>
          </div>
        )}

        {/* Quick Actions */}
        <div className="card quick-actions-card">
          <h2>Quick Actions</h2>
          <div className="action-links">
            <Link to="/send-money" className="action-link">
              💸 Send Money
            </Link>
            <Link to="/beneficiaries" className="action-link">
              👥 Manage Beneficiaries
            </Link>
            <Link to="/transactions" className="action-link">
              📊 View Transactions
            </Link>
            <Link to="/profile" className="action-link">
              ⚙️ Update Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
