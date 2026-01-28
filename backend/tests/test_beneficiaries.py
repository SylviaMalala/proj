from app import db
from app.models.user import User
from app.models.wallet import Wallet

def test_add_beneficiary(client, auth_headers, app):
    """Test adding a beneficiary"""
    with app.app_context():
        # Create a user to add as beneficiary
        beneficiary_user = User(
            email='beneficiary@example.com',
            username='beneficiary',
            first_name='Beneficiary',
            last_name='User',
            phone_number='+6666666666'
        )
        beneficiary_user.set_password('password123')
        db.session.add(beneficiary_user)
        db.session.flush()
        
        wallet = Wallet(user_id=beneficiary_user.id)
        db.session.add(wallet)
        db.session.commit()
        
        beneficiary_id = beneficiary_user.id
    
    # Add beneficiary
    response = client.post('/api/beneficiaries/',
                          headers=auth_headers,
                          json={
                              'beneficiary_id': beneficiary_id,
                              'nickname': 'My Friend'
                          })
    
    assert response.status_code == 201
    data = response.get_json()
    assert 'beneficiary' in data
    assert data['beneficiary']['nickname'] == 'My Friend'

def test_add_duplicate_beneficiary(client, auth_headers, app):
    """Test adding a duplicate beneficiary"""
    with app.app_context():
        beneficiary_user = User(
            email='dup_beneficiary@example.com',
            username='dup_beneficiary',
            first_name='Dup',
            last_name='Beneficiary',
            phone_number='+7777777777'
        )
        beneficiary_user.set_password('password123')
        db.session.add(beneficiary_user)
        db.session.flush()
        
        wallet = Wallet(user_id=beneficiary_user.id)
        db.session.add(wallet)
        db.session.commit()
        
        beneficiary_id = beneficiary_user.id
    
    # Add beneficiary first time
    client.post('/api/beneficiaries/',
               headers=auth_headers,
               json={'beneficiary_id': beneficiary_id})
    
    # Try to add again
    response = client.post('/api/beneficiaries/',
                          headers=auth_headers,
                          json={'beneficiary_id': beneficiary_id})
    
    assert response.status_code == 400
    data = response.get_json()
    assert 'error' in data

def test_get_beneficiaries(client, auth_headers):
    """Test getting all beneficiaries"""
    response = client.get('/api/beneficiaries/', headers=auth_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'beneficiaries' in data
    assert isinstance(data['beneficiaries'], list)

def test_update_beneficiary(client, auth_headers, app):
    """Test updating beneficiary nickname"""
    with app.app_context():
        beneficiary_user = User(
            email='update_ben@example.com',
            username='update_ben',
            first_name='Update',
            last_name='Ben',
            phone_number='+8888888888'
        )
        beneficiary_user.set_password('password123')
        db.session.add(beneficiary_user)
        db.session.flush()
        
        wallet = Wallet(user_id=beneficiary_user.id)
        db.session.add(wallet)
        db.session.commit()
        
        beneficiary_id = beneficiary_user.id
    
    # Add beneficiary
    add_response = client.post('/api/beneficiaries/',
                               headers=auth_headers,
                               json={'beneficiary_id': beneficiary_id, 'nickname': 'Old Name'})
    
    beneficiary_record_id = add_response.get_json()['beneficiary']['id']
    
    # Update nickname
    response = client.put(f'/api/beneficiaries/{beneficiary_record_id}',
                         headers=auth_headers,
                         json={'nickname': 'New Name'})
    
    assert response.status_code == 200
    data = response.get_json()
    assert data['beneficiary']['nickname'] == 'New Name'

def test_delete_beneficiary(client, auth_headers, app):
    """Test deleting a beneficiary"""
    with app.app_context():
        beneficiary_user = User(
            email='delete_ben@example.com',
            username='delete_ben',
            first_name='Delete',
            last_name='Ben',
            phone_number='+9999999999'
        )
        beneficiary_user.set_password('password123')
        db.session.add(beneficiary_user)
        db.session.flush()
        
        wallet = Wallet(user_id=beneficiary_user.id)
        db.session.add(wallet)
        db.session.commit()
        
        beneficiary_id = beneficiary_user.id
    
    # Add beneficiary
    add_response = client.post('/api/beneficiaries/',
                               headers=auth_headers,
                               json={'beneficiary_id': beneficiary_id})
    
    beneficiary_record_id = add_response.get_json()['beneficiary']['id']
    
    # Delete beneficiary
    response = client.delete(f'/api/beneficiaries/{beneficiary_record_id}',
                            headers=auth_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'message' in data

def test_search_users(client, auth_headers, app):
    """Test searching for users"""
    with app.app_context():
        search_user = User(
            email='searchable@example.com',
            username='searchable',
            first_name='Search',
            last_name='Able',
            phone_number='+1010101010'
        )
        search_user.set_password('password123')
        db.session.add(search_user)
        
        wallet = Wallet(user_id=search_user.id)
        db.session.add(wallet)
        db.session.commit()
    
    # Search for user
    response = client.get('/api/beneficiaries/search?q=searchable',
                         headers=auth_headers)
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'users' in data
    assert len(data['users']) > 0
