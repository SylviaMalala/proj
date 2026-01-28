from app import db
from app.models.user import User
from app.models.wallet import Wallet

def test_send_money_success(client, auth_headers, app):
    """Test successful money transfer"""
    with app.app_context():
        # Create a receiver user
        receiver = User(
            email='receiver@example.com',
            username='receiver',
            first_name='Receiver',
            last_name='User',
            phone_number='+4444444444'
        )
        receiver.set_password('password123')
        db.session.add(receiver)
        db.session.flush()
        
        receiver_wallet = Wallet(user_id=receiver.id)
        db.session.add(receiver_wallet)
        db.session.commit()
        
        receiver_id = receiver.id
    
    # Deposit funds to sender
    client.post('/api/wallets/deposit',
               headers=auth_headers,
               json={'amount': 200.00})
    
    # Send money
    response = client.post('/api/transactions/send',
                          headers=auth_headers,
                          json={
                              'receiver_id': receiver_id,
                              'amount': 50.00,
                              'description': 'Test transfer'
                          })
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'transaction' in data
    assert float(data['transaction']['amount']) == 50.00

def test_send_money_insufficient_funds(client, auth_headers, app):
    """Test transfer with insufficient funds"""
    with app.app_context():
        receiver = User(
            email='receiver2@example.com',
            username='receiver2',
            first_name='Receiver',
            last_name='Two',
            phone_number='+5555555555'
        )
        receiver.set_password('password123')
        db.session.add(receiver)
        db.session.flush()
        
        receiver_wallet = Wallet(user_id=receiver.id)
        db.session.add(receiver_wallet)
        db.session.commit()
        
        receiver_id = receiver.id
    
    # Try to send without sufficient funds
    response = client.post('/api/transactions/send',
                          headers=auth_headers,
                          json={
                              'receiver_id': receiver_id,
                              'amount': 1000.00
                          })
    
    assert response.status_code == 400
    data = response.get_json()
    assert 'error' in data

def test_get_transactions(client, auth_headers):
    """Test getting user transactions"""
    response = client.get('/api/transactions/', headers=auth_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'transactions' in data
    assert isinstance(data['transactions'], list)

def test_get_transaction_summary(client, auth_headers):
    """Test getting transaction summary"""
    response = client.get('/api/transactions/summary', headers=auth_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'total_sent' in data
    assert 'total_received' in data
    assert 'total_fees_paid' in data
