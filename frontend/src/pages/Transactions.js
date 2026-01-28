import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getTransactions } from '../slices/transactionSlice';

const Transactions = () => {
  const [page, setPage] = useState(1);
  const [filterType, setFilterType] = useState('');
  
  const dispatch = useDispatch();
  const { transactions, loading, total, pages, currentPage } = useSelector(
    (state) => state.transactions
  );
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getTransactions({ page, type: filterType }));
  }, [dispatch, page, filterType]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTransactionType = (transaction) => {
    if (transaction.transaction_type === 'deposit') return 'Deposit';
    if (transaction.sender_id === user?.id) return 'Sent';
    return 'Received';
  };

  const getAmountClass = (transaction) => {
    if (transaction.transaction_type === 'deposit') return 'amount-positive';
    if (transaction.sender_id === user?.id) return 'amount-negative';
    return 'amount-positive';
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Transaction History</h1>
        <div className="filters">
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="">All Transactions</option>
            <option value="transfer">Transfers</option>
            <option value="deposit">Deposits</option>
          </select>
        </div>
      </div>

      {loading && <div className="loading">Loading transactions...</div>}

      {!loading && transactions.length === 0 && (
        <div className="empty-state">
          <p>No transactions found</p>
        </div>
      )}

      {!loading && transactions.length > 0 && (
        <>
          <div className="transactions-list">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="transaction-item">
                <div className="transaction-info">
                  <div className="transaction-type">
                    {getTransactionType(transaction)}
                  </div>
                  <div className="transaction-details">
                    {transaction.transaction_type === 'deposit' ? (
                      <p>Deposit to wallet</p>
                    ) : transaction.sender_id === user?.id ? (
                      <p>To: {transaction.receiver}</p>
                    ) : (
                      <p>From: {transaction.sender}</p>
                    )}
                    <small>{transaction.description}</small>
                  </div>
                </div>
                <div className="transaction-right">
                  <div className={`transaction-amount ${getAmountClass(transaction)}`}>
                    {transaction.sender_id === user?.id && transaction.transaction_type === 'transfer' ? '-' : '+'}
                    ${transaction.amount}
                  </div>
                  <div className="transaction-date">{formatDate(transaction.created_at)}</div>
                  {transaction.transaction_fee > 0 && transaction.sender_id === user?.id && (
                    <small className="transaction-fee">Fee: ${transaction.transaction_fee}</small>
                  )}
                </div>
              </div>
            ))}
          </div>

          {pages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setPage(page - 1)}
                disabled={currentPage === 1}
                className="btn btn-secondary"
              >
                Previous
              </button>
              <span className="page-info">
                Page {currentPage} of {pages}
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={currentPage === pages}
                className="btn btn-secondary"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Transactions;
