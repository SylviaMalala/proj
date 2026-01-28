import pytest
from app import create_app, db
from app.models.user import User
from app.models.wallet import Wallet

@pytest.fixture
def app():
    """Create and configure a test app instance"""
    app = create_app('testing')
    
    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()

@pytest.fixture
def client(app):
    """Create a test client"""
    return app.test_client()

@pytest.fixture
def auth_headers(client):
    """Create a test user and return authentication headers"""
    # Register a test user
    response = client.post('/api/auth/register', json={
        'email': 'test@example.com',
        'username': 'testuser',
        'password': 'password123',
        'first_name': 'Test',
        'last_name': 'User',
        'phone_number': '+1234567890'
    })
    
    data = response.get_json()
    token = data['access_token']
    
    return {'Authorization': f'Bearer {token}'}

@pytest.fixture
def admin_headers(client, app):
    """Create an admin user and return authentication headers"""
    with app.app_context():
        # Create admin user
        admin = User(
            email='admin@example.com',
            username='admin',
            first_name='Admin',
            last_name='User',
            phone_number='+9876543210',
            is_admin=True
        )
        admin.set_password('admin123')
        db.session.add(admin)
        
        # Create wallet for admin
        wallet = Wallet(user_id=admin.id)
        db.session.add(wallet)
        db.session.commit()
        
        # Login
        response = client.post('/api/auth/login', json={
            'email': 'admin@example.com',
            'password': 'admin123'
        })
        
        data = response.get_json()
        token = data['access_token']
        
        return {'Authorization': f'Bearer {token}'}
