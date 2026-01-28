# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <access_token>
```

---

## Authentication Endpoints

### Register User
**POST** `/auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "securepassword",
  "first_name": "John",
  "last_name": "Doe",
  "phone_number": "+1234567890"
}
```

**Response:** `201 Created`
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "johndoe",
    "first_name": "John",
    "last_name": "Doe",
    "phone_number": "+1234567890",
    "is_admin": false,
    "is_active": true,
    "wallet": {
      "id": 1,
      "balance": "0.00",
      "currency": "USD"
    }
  },
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### Login
**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "user": { ...user_object... },
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### Refresh Token
**POST** `/auth/refresh`

**Headers:**
```
Authorization: Bearer <refresh_token>
```

**Response:** `200 OK`
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### Get Current User
**GET** `/auth/me`

**Response:** `200 OK`
```json
{
  "user": { ...user_object_with_wallet... }
}
```

---

## User Endpoints

### Get Profile
**GET** `/users/profile`

**Response:** `200 OK`
```json
{
  "user": { ...user_object_with_wallet... }
}
```

### Update Profile
**PUT** `/users/profile`

**Request Body:**
```json
{
  "first_name": "Jane",
  "last_name": "Smith",
  "phone_number": "+1987654321",
  "password": "newpassword123"  // Optional
}
```

**Response:** `200 OK`
```json
{
  "message": "Profile updated successfully",
  "user": { ...updated_user_object... }
}
```

### Get Wallet Analytics
**GET** `/users/analytics`

**Response:** `200 OK`
```json
{
  "analytics": {
    "current_balance": "500.00",
    "total_sent": "200.00",
    "total_received": "150.00",
    "total_deposited": "550.00",
    "transaction_count": 15,
    "sent_count": 5,
    "received_count": 7,
    "deposit_count": 3
  }
}
```

---

## Wallet Endpoints

### Get Wallet
**GET** `/wallets/`

**Response:** `200 OK`
```json
{
  "wallet": {
    "id": 1,
    "user_id": 1,
    "balance": "500.00",
    "currency": "USD",
    "created_at": "2026-01-20T10:00:00",
    "updated_at": "2026-01-27T15:30:00"
  }
}
```

### Deposit Funds
**POST** `/wallets/deposit`

**Request Body:**
```json
{
  "amount": 100.00,
  "description": "Monthly deposit"  // Optional
}
```

**Response:** `200 OK`
```json
{
  "message": "Funds deposited successfully",
  "wallet": { ...updated_wallet... },
  "transaction": { ...transaction_object... }
}
```

### Get Balance
**GET** `/wallets/balance`

**Response:** `200 OK`
```json
{
  "balance": "600.00",
  "currency": "USD"
}
```

---

## Transaction Endpoints

### Get Transactions
**GET** `/transactions/?page=1&per_page=20&type=transfer`

**Query Parameters:**
- `page` (optional, default: 1)
- `per_page` (optional, default: 20)
- `type` (optional): 'transfer' or 'deposit'

**Response:** `200 OK`
```json
{
  "transactions": [
    {
      "id": 1,
      "sender_id": 1,
      "receiver_id": 2,
      "amount": "50.00",
      "transaction_type": "transfer",
      "status": "completed",
      "description": "Payment for services",
      "transaction_fee": "0.50",
      "reference": "TRF-ABC123XYZ",
      "created_at": "2026-01-27T14:30:00",
      "sender": "johndoe",
      "receiver": "janedoe"
    }
  ],
  "total": 50,
  "pages": 3,
  "current_page": 1
}
```

### Send Money
**POST** `/transactions/send`

**Request Body:**
```json
{
  "receiver_id": 2,
  "amount": 50.00,
  "description": "Payment for services"  // Optional
}
```

**Response:** `200 OK`
```json
{
  "message": "Money sent successfully",
  "transaction": { ...transaction_object... },
  "new_balance": "549.50"
}
```

### Get Transaction Details
**GET** `/transactions/:id`

**Response:** `200 OK`
```json
{
  "transaction": { ...transaction_object... }
}
```

### Get Transaction Summary
**GET** `/transactions/summary`

**Response:** `200 OK`
```json
{
  "total_sent": "200.00",
  "total_received": "150.00",
  "total_fees_paid": "2.50",
  "sent_count": 5,
  "received_count": 7,
  "recent_transactions": [ ...last_10_transactions... ]
}
```

---

## Beneficiary Endpoints

### Get Beneficiaries
**GET** `/beneficiaries/`

**Response:** `200 OK`
```json
{
  "beneficiaries": [
    {
      "id": 1,
      "user_id": 1,
      "beneficiary_id": 2,
      "nickname": "Sister",
      "beneficiary_username": "janedoe",
      "beneficiary_email": "jane@example.com",
      "beneficiary_name": "Jane Doe",
      "created_at": "2026-01-25T10:00:00"
    }
  ]
}
```

### Add Beneficiary
**POST** `/beneficiaries/`

**Request Body:**
```json
{
  "beneficiary_id": 2,
  "nickname": "Sister"  // Optional
}
```

**Response:** `201 Created`
```json
{
  "message": "Beneficiary added successfully",
  "beneficiary": { ...beneficiary_object... }
}
```

### Update Beneficiary
**PUT** `/beneficiaries/:id`

**Request Body:**
```json
{
  "nickname": "Best Friend"
}
```

**Response:** `200 OK`
```json
{
  "message": "Beneficiary updated successfully",
  "beneficiary": { ...updated_beneficiary... }
}
```

### Delete Beneficiary
**DELETE** `/beneficiaries/:id`

**Response:** `200 OK`
```json
{
  "message": "Beneficiary removed successfully"
}
```

### Search Users
**GET** `/beneficiaries/search?q=jane`

**Query Parameters:**
- `q` (required): Search query

**Response:** `200 OK`
```json
{
  "users": [
    {
      "id": 2,
      "username": "janedoe",
      "email": "jane@example.com",
      "name": "Jane Doe"
    }
  ]
}
```

---

## Admin Endpoints

All admin endpoints require `is_admin=true` for the authenticated user.

### Get All Users
**GET** `/admin/users?page=1&per_page=20`

**Response:** `200 OK`
```json
{
  "users": [ ...array_of_users_with_wallets... ],
  "total": 100,
  "pages": 5,
  "current_page": 1
}
```

### Get User
**GET** `/admin/users/:id`

**Response:** `200 OK`
```json
{
  "user": { ...user_object_with_wallet... }
}
```

### Update User
**PUT** `/admin/users/:id`

**Request Body:**
```json
{
  "first_name": "Updated",
  "last_name": "Name",
  "phone_number": "+1111111111",
  "is_active": true,
  "is_admin": false
}
```

**Response:** `200 OK`
```json
{
  "message": "User updated successfully",
  "user": { ...updated_user... }
}
```

### Delete User
**DELETE** `/admin/users/:id`

**Response:** `200 OK`
```json
{
  "message": "User deleted successfully"
}
```

### Get All Transactions
**GET** `/admin/transactions?page=1&per_page=50`

**Response:** `200 OK`
```json
{
  "transactions": [ ...array_of_all_transactions... ],
  "total": 500,
  "pages": 10,
  "current_page": 1
}
```

### Get System Analytics
**GET** `/admin/analytics`

**Response:** `200 OK`
```json
{
  "users": {
    "total": 100,
    "active": 85,
    "inactive": 15
  },
  "wallets": {
    "total": 100,
    "total_balance": "50000.00"
  },
  "transactions": {
    "total": 500,
    "transfers": 450,
    "deposits": 50
  },
  "revenue": {
    "total_fees": "450.00"
  },
  "recent_transactions": [ ...last_10_transactions... ]
}
```

### Get Profit Trends
**GET** `/admin/profit-trends`

**Response:** `200 OK`
```json
{
  "profit_trends": [
    {
      "year": 2026,
      "month": 1,
      "total_fees": "150.00",
      "transaction_count": 150
    }
  ]
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Error message describing what went wrong"
}
```

### 401 Unauthorized
```json
{
  "error": "Invalid email or password"
}
```

### 403 Forbidden
```json
{
  "error": "Admin access required"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Error message"
}
```

---

## Transaction Fees

- **Fee Rate**: 1% of transaction amount
- **Minimum Fee**: $0.50
- **Calculation**: `max(amount * 0.01, 0.50)`
- **Examples**:
  - $10 transfer → $0.50 fee (minimum)
  - $50 transfer → $0.50 fee
  - $100 transfer → $1.00 fee
  - $500 transfer → $5.00 fee

---

## Rate Limiting

Currently, there are no rate limits implemented, but it's recommended to:
- Implement rate limiting in production
- Suggested: 100 requests per minute per IP
- Use Flask-Limiter or similar

---

## CORS Policy

CORS is enabled for all origins in development. For production:
- Configure specific allowed origins
- Use environment variables for CORS settings
- Implement proper security headers
