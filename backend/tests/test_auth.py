def test_register_success(client):
    """Test successful user registration"""
    response = client.post('/api/auth/register', json={
        'email': 'newuser@example.com',
        'username': 'newuser',
        'password': 'password123',
        'first_name': 'New',
        'last_name': 'User',
        'phone_number': '+1111111111'
    })
    
    assert response.status_code == 201
    data = response.get_json()
    assert 'user' in data
    assert 'access_token' in data
    assert data['user']['email'] == 'newuser@example.com'

def test_register_duplicate_email(client, auth_headers):
    """Test registration with duplicate email"""
    response = client.post('/api/auth/register', json={
        'email': 'test@example.com',
        'username': 'anotheruser',
        'password': 'password123',
        'first_name': 'Another',
        'last_name': 'User',
        'phone_number': '+2222222222'
    })
    
    assert response.status_code == 400
    data = response.get_json()
    assert 'error' in data

def test_login_success(client):
    """Test successful login"""
    # First register
    client.post('/api/auth/register', json={
        'email': 'login@example.com',
        'username': 'loginuser',
        'password': 'password123',
        'first_name': 'Login',
        'last_name': 'User',
        'phone_number': '+3333333333'
    })
    
    # Then login
    response = client.post('/api/auth/login', json={
        'email': 'login@example.com',
        'password': 'password123'
    })
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'access_token' in data
    assert 'user' in data

def test_login_invalid_credentials(client):
    """Test login with invalid credentials"""
    response = client.post('/api/auth/login', json={
        'email': 'nonexistent@example.com',
        'password': 'wrongpassword'
    })
    
    assert response.status_code == 401
    data = response.get_json()
    assert 'error' in data

def test_get_current_user(client, auth_headers):
    """Test getting current user details"""
    response = client.get('/api/auth/me', headers=auth_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'user' in data
    assert data['user']['email'] == 'test@example.com'
