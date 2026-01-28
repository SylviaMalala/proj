def test_get_wallet(client, auth_headers):
    """Test getting user wallet"""
    response = client.get('/api/wallets/', headers=auth_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'wallet' in data
    assert 'balance' in data['wallet']

def test_deposit_funds(client, auth_headers):
    """Test depositing funds to wallet"""
    response = client.post('/api/wallets/deposit', 
                          headers=auth_headers,
                          json={'amount': 100.00, 'description': 'Test deposit'})
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'wallet' in data
    assert float(data['wallet']['balance']) == 100.00

def test_deposit_invalid_amount(client, auth_headers):
    """Test depositing invalid amount"""
    response = client.post('/api/wallets/deposit',
                          headers=auth_headers,
                          json={'amount': -50.00})
    
    assert response.status_code == 400
    data = response.get_json()
    assert 'error' in data

def test_get_balance(client, auth_headers):
    """Test getting wallet balance"""
    # First deposit some funds
    client.post('/api/wallets/deposit',
               headers=auth_headers,
               json={'amount': 50.00})
    
    # Then get balance
    response = client.get('/api/wallets/balance', headers=auth_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'balance' in data
    assert float(data['balance']) == 50.00
