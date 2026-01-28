import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  getAllUsers,
  getAllTransactions,
  getAnalytics,
  getProfitTrends,
  updateUser,
  deleteUser,
} from '../slices/adminSlice';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userFormData, setUserFormData] = useState({});

  const dispatch = useDispatch();
  const { users, transactions, analytics, profitTrends, loading } = useSelector(
    (state) => state.admin
  );

  useEffect(() => {
    dispatch(getAllUsers());
    dispatch(getAllTransactions());
    dispatch(getAnalytics());
    dispatch(getProfitTrends());
  }, [dispatch]);

  const handleUpdateUser = async (userId) => {
    await dispatch(updateUser({ userId, data: userFormData }));
    setSelectedUser(null);
    dispatch(getAllUsers());
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      await dispatch(deleteUser(userId));
      dispatch(getAllUsers());
    }
  };

  const formatChartData = () => {
    return profitTrends.map(trend => ({
      name: `${trend.year}-${String(trend.month).padStart(2, '0')}`,
      revenue: parseFloat(trend.total_fees),
      transactions: trend.transaction_count,
    }));
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <div className="admin-tabs">
          <button
            className={activeTab === 'overview' ? 'tab-active' : ''}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button
            className={activeTab === 'users' ? 'tab-active' : ''}
            onClick={() => setActiveTab('users')}
          >
            Users
          </button>
          <button
            className={activeTab === 'transactions' ? 'tab-active' : ''}
            onClick={() => setActiveTab('transactions')}
          >
            Transactions
          </button>
          <button
            className={activeTab === 'trends' ? 'tab-active' : ''}
            onClick={() => setActiveTab('trends')}
          >
            Trends
          </button>
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && analytics && (
        <div className="admin-content">
          <div className="stats-grid">
            <div className="card stats-card">
              <h3>Total Users</h3>
              <p className="stats-value">{analytics.users.total}</p>
              <small>Active: {analytics.users.active} | Inactive: {analytics.users.inactive}</small>
            </div>

            <div className="card stats-card">
              <h3>Total Wallets</h3>
              <p className="stats-value">{analytics.wallets.total}</p>
              <small>Total Balance: ${analytics.wallets.total_balance}</small>
            </div>

            <div className="card stats-card">
              <h3>Total Transactions</h3>
              <p className="stats-value">{analytics.transactions.total}</p>
              <small>
                Transfers: {analytics.transactions.transfers} | Deposits: {analytics.transactions.deposits}
              </small>
            </div>

            <div className="card stats-card revenue-card">
              <h3>Total Revenue</h3>
              <p className="stats-value">${analytics.revenue.total_fees}</p>
              <small>From transaction fees</small>
            </div>
          </div>

          <div className="card recent-transactions-card">
            <h2>Recent Transactions</h2>
            <div className="transactions-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Type</th>
                    <th>Sender</th>
                    <th>Receiver</th>
                    <th>Amount</th>
                    <th>Fee</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.recent_transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>{tx.id}</td>
                      <td>
                        <span className={`badge badge-${tx.transaction_type}`}>
                          {tx.transaction_type}
                        </span>
                      </td>
                      <td>{tx.sender}</td>
                      <td>{tx.receiver || '-'}</td>
                      <td>${tx.amount}</td>
                      <td>${tx.transaction_fee}</td>
                      <td>{new Date(tx.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="admin-content">
          <div className="card">
            <h2>All Users ({users.length})</h2>
            {loading ? (
              <div className="loading">Loading users...</div>
            ) : (
              <div className="users-table">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Username</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Balance</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td>{user.id}</td>
                        <td>{user.username}</td>
                        <td>{user.first_name} {user.last_name}</td>
                        <td>{user.email}</td>
                        <td>{user.phone_number}</td>
                        <td>${user.wallet?.balance || '0.00'}</td>
                        <td>
                          <span className={`badge ${user.is_active ? 'badge-active' : 'badge-inactive'}`}>
                            {user.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => {
                              setSelectedUser(user);
                              setUserFormData({
                                is_active: user.is_active,
                                is_admin: user.is_admin,
                              });
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDeleteUser(user.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Transactions Tab */}
      {activeTab === 'transactions' && (
        <div className="admin-content">
          <div className="card">
            <h2>All Transactions ({transactions.length})</h2>
            {loading ? (
              <div className="loading">Loading transactions...</div>
            ) : (
              <div className="transactions-table">
                <table>
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Type</th>
                      <th>Sender</th>
                      <th>Receiver</th>
                      <th>Amount</th>
                      <th>Fee</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.id}>
                        <td>{tx.reference}</td>
                        <td>
                          <span className={`badge badge-${tx.transaction_type}`}>
                            {tx.transaction_type}
                          </span>
                        </td>
                        <td>{tx.sender}</td>
                        <td>{tx.receiver || '-'}</td>
                        <td>${tx.amount}</td>
                        <td>${tx.transaction_fee}</td>
                        <td>
                          <span className={`badge badge-${tx.status}`}>
                            {tx.status}
                          </span>
                        </td>
                        <td>{new Date(tx.created_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Trends Tab */}
      {activeTab === 'trends' && profitTrends.length > 0 && (
        <div className="admin-content">
          <div className="card">
            <h2>Revenue Trends (Last 12 Months)</h2>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={formatChartData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="revenue"
                  stroke="#8884d8"
                  name="Revenue ($)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="transactions"
                  stroke="#82ca9d"
                  name="Transactions"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2>Monthly Breakdown</h2>
            <div className="trends-table">
              <table>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Revenue</th>
                    <th>Transaction Count</th>
                  </tr>
                </thead>
                <tbody>
                  {profitTrends.map((trend, index) => (
                    <tr key={index}>
                      <td>{trend.year}-{String(trend.month).padStart(2, '0')}</td>
                      <td>${trend.total_fees}</td>
                      <td>{trend.transaction_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit User: {selectedUser.username}</h2>
              <button className="close-btn" onClick={() => setSelectedUser(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    checked={userFormData.is_active}
                    onChange={(e) =>
                      setUserFormData({ ...userFormData, is_active: e.target.checked })
                    }
                  />
                  Active
                </label>
              </div>
              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    checked={userFormData.is_admin}
                    onChange={(e) =>
                      setUserFormData({ ...userFormData, is_admin: e.target.checked })
                    }
                  />
                  Administrator
                </label>
              </div>
              <div className="modal-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => handleUpdateUser(selectedUser.id)}
                >
                  Save Changes
                </button>
                <button className="btn btn-secondary" onClick={() => setSelectedUser(null)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
