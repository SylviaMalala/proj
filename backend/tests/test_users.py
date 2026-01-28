def test_get_profile(client, auth_headers):
    """Test getting user profile"""
    response = client.get('/api/users/profile', headers=auth_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'user' in data
    assert data['user']['email'] == 'test@example.com'

def test_update_profile(client, auth_headers):
    """Test updating user profile"""
    response = client.put('/api/users/profile',
                         headers=auth_headers,
                         json={
                             'first_name': 'Updated',
                             'last_name': 'Name'
                         })
    
    assert response.status_code == 200
    data = response.get_json()
    assert data['user']['first_name'] == 'Updated'
    assert data['user']['last_name'] == 'Name'

def test_update_password(client, auth_headers):
    """Test updating user password"""
    response = client.put('/api/users/profile',
                         headers=auth_headers,
                         json={'password': 'newpassword123'})
    
    assert response.status_code == 200
    
    # Try to login with new password
    login_response = client.post('/api/auth/login', json={
        'email': 'test@example.com',
        'password': 'newpassword123'
    })
    
    assert login_response.status_code == 200

def test_get_analytics(client, auth_headers):
    """Test getting user wallet analytics"""
    response = client.get('/api/users/analytics', headers=auth_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'analytics' in data
    assert 'current_balance' in data['analytics']
    assert 'total_sent' in data['analytics']
    assert 'total_received' in data['analytics']
