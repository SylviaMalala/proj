from app import db
from app.models.user import User
from app.models.wallet import Wallet

def test_admin_get_all_users(client, admin_headers):
    """Test admin getting all users"""
    response = client.get('/api/admin/users', headers=admin_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'users' in data
    assert isinstance(data['users'], list)

def test_non_admin_access(client, auth_headers):
    """Test non-admin user accessing admin routes"""
    response = client.get('/api/admin/users', headers=auth_headers)
    
    assert response.status_code == 403
    data = response.get_json()
    assert 'error' in data

def test_admin_get_user(client, admin_headers, app):
    """Test admin getting specific user"""
    with app.app_context():
        # Get the test user
        user = User.query.filter_by(email='test@example.com').first()
        user_id = user.id if user else None
    
    if user_id:
        response = client.get(f'/api/admin/users/{user_id}', headers=admin_headers)
        
        assert response.status_code == 200
        data = response.get_json()
        assert 'user' in data

def test_admin_update_user(client, admin_headers, app):
    """Test admin updating a user"""
    with app.app_context():
        # Create a user to update
        update_user = User(
            email='toupdate@example.com',
            username='toupdate',
            first_name='To',
            last_name='Update',
            phone_number='+1212121212'
        )
        update_user.set_password('password123')
        db.session.add(update_user)
        db.session.flush()
        
        wallet = Wallet(user_id=update_user.id)
        db.session.add(wallet)
        db.session.commit()
        
        user_id = update_user.id
    
    # Update user
    response = client.put(f'/api/admin/users/{user_id}',
                         headers=admin_headers,
                         json={
                             'first_name': 'Changed',
                             'is_active': False
                         })
    
    assert response.status_code == 200
    data = response.get_json()
    assert data['user']['first_name'] == 'Changed'
    assert data['user']['is_active'] == False

def test_admin_delete_user(client, admin_headers, app):
    """Test admin deleting a user"""
    with app.app_context():
        # Create a user to delete
        delete_user = User(
            email='todelete@example.com',
            username='todelete',
            first_name='To',
            last_name='Delete',
            phone_number='+1313131313'
        )
        delete_user.set_password('password123')
        db.session.add(delete_user)
        db.session.flush()
        
        wallet = Wallet(user_id=delete_user.id)
        db.session.add(wallet)
        db.session.commit()
        
        user_id = delete_user.id
    
    # Delete user
    response = client.delete(f'/api/admin/users/{user_id}', headers=admin_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'message' in data

def test_admin_get_all_transactions(client, admin_headers):
    """Test admin getting all transactions"""
    response = client.get('/api/admin/transactions', headers=admin_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'transactions' in data
    assert isinstance(data['transactions'], list)

def test_admin_get_analytics(client, admin_headers):
    """Test admin getting system analytics"""
    response = client.get('/api/admin/analytics', headers=admin_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'users' in data
    assert 'wallets' in data
    assert 'transactions' in data
    assert 'revenue' in data

def test_admin_get_profit_trends(client, admin_headers):
    """Test admin getting profit trends"""
    response = client.get('/api/admin/profit-trends', headers=admin_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'profit_trends' in data
    assert isinstance(data['profit_trends'], list)
