# Money Transfer App

A full-stack money transfer application built with Flask (backend) and React (frontend) featuring secure transactions, wallet management, and comprehensive admin controls.

## 🚀 Features

### User Features
- **Account Management**
  - User registration and authentication with JWT
  - Profile management (update details, change password)
  - View account analytics

- **Wallet Operations**
  - Add funds to wallet (deposits)
  - View current balance and transaction history
  - Real-time wallet analytics

- **Money Transfers**
  - Send money to beneficiaries
  - Transaction fee calculation (1% with $0.50 minimum)
  - Transaction history with filters
  - Transaction summaries and analytics

- **Beneficiary Management**
  - Add/remove beneficiaries
  - Search for users by username, email, or phone
  - Assign nicknames to beneficiaries

### Admin Features
- **User Management**
  - View all users with pagination
  - Edit user details (status, roles)
  - Delete users
  - Activate/deactivate accounts

- **Transaction Monitoring**
  - View all system transactions
  - Transaction analytics and summaries

- **Analytics Dashboard**
  - User statistics (total, active, inactive)
  - Wallet statistics (total balance, count)
  - Transaction statistics (transfers, deposits)
  - Revenue from transaction fees

- **Profit Trends**
  - Monthly revenue charts
  - Transaction count trends
  - Exportable data for business decisions

## 🛠️ Tech Stack

### Backend
- **Framework**: Flask 3.0.0
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy
- **Authentication**: Flask-JWT-Extended
- **Password Hashing**: Flask-Bcrypt
- **Testing**: Pytest

### Frontend
- **Framework**: React 18
- **State Management**: Redux Toolkit
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Charts**: Recharts
- **Styling**: Custom CSS (Mobile-responsive)

## 📋 Prerequisites

- Python 3.8+
- Node.js 16+
- PostgreSQL 12+
- npm or yarn

## 🔧 Installation & Setup

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create and activate virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up PostgreSQL database**
   ```bash
   # Create database
   createdb money_transfer_db
   
   # For testing
   createdb money_transfer_test_db
   ```

5. **Configure environment variables**
   ```bash
   # Copy .env file and update with your settings
   cp .env.example .env
   
   # Edit .env with your database credentials
   DATABASE_URL=postgresql://username:password@localhost/money_transfer_db
   SECRET_KEY=your-secret-key
   JWT_SECRET_KEY=your-jwt-secret-key
   ```

6. **Initialize database**
   ```bash
   flask db init
   flask db migrate -m "Initial migration"
   flask db upgrade
   ```

7. **Run the backend server**
   ```bash
   python run.py
   ```
   The backend will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm start
   ```
   The frontend will run on `http://localhost:3000`

## 🧪 Running Tests

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/analytics` - Get wallet analytics

### Wallets
- `GET /api/wallets/` - Get user wallet
- `POST /api/wallets/deposit` - Deposit funds
- `GET /api/wallets/balance` - Get wallet balance

### Transactions
- `GET /api/transactions/` - Get user transactions
- `POST /api/transactions/send` - Send money
- `GET /api/transactions/:id` - Get transaction details
- `GET /api/transactions/summary` - Get transaction summary

### Beneficiaries
- `GET /api/beneficiaries/` - Get all beneficiaries
- `POST /api/beneficiaries/` - Add beneficiary
- `PUT /api/beneficiaries/:id` - Update beneficiary
- `DELETE /api/beneficiaries/:id` - Remove beneficiary
- `GET /api/beneficiaries/search` - Search users

### Admin (Requires admin role)
- `GET /api/admin/users` - Get all users
- `GET /api/admin/users/:id` - Get specific user
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/transactions` - Get all transactions
- `GET /api/admin/analytics` - Get system analytics
- `GET /api/admin/profit-trends` - Get profit trends

## 🎨 Project Structure

```
proj/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── wallet.py
│   │   │   ├── transaction.py
│   │   │   └── beneficiary.py
│   │   └── routes/
│   │       ├── auth.py
│   │       ├── users.py
│   │       ├── wallets.py
│   │       ├── transactions.py
│   │       ├── beneficiaries.py
│   │       └── admin.py
│   ├── tests/
│   ├── config.py
│   ├── run.py
│   └── requirements.txt
└── frontend/
    ├── public/
    ├── src/
    │   ├── api/
    │   │   └── axios.js
    │   ├── slices/
    │   │   ├── authSlice.js
    │   │   ├── walletSlice.js
    │   │   ├── transactionSlice.js
    │   │   ├── beneficiarySlice.js
    │   │   └── adminSlice.js
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   └── ProtectedRoute.js
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Dashboard.js
    │   │   ├── DepositFunds.js
    │   │   ├── SendMoney.js
    │   │   ├── Transactions.js
    │   │   ├── Beneficiaries.js
    │   │   ├── Profile.js
    │   │   └── AdminDashboard.js
    │   ├── App.js
    │   ├── store.js
    │   └── index.css
    └── package.json
```

## 👤 Creating an Admin User

To create an admin user, you can either:

1. **Via Python Shell**
   ```python
   from app import create_app, db
   from app.models.user import User
   from app.models.wallet import Wallet

   app = create_app()
   with app.app_context():
       admin = User(
           email='admin@example.com',
           username='admin',
           first_name='Admin',
           last_name='User',
           phone_number='+1234567890',
           is_admin=True
       )
       admin.set_password('admin123')
       db.session.add(admin)
       
       wallet = Wallet(user_id=admin.id)
       db.session.add(wallet)
       db.session.commit()
   ```

2. **Via Registration**
   - Register normally through the API
   - Update the database directly to set `is_admin=True`

## 🔒 Security Features

- **Password Hashing**: BCrypt for secure password storage
- **JWT Authentication**: Secure token-based authentication
- **Token Refresh**: Automatic token refresh for seamless user experience
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Protection**: SQLAlchemy ORM prevents SQL injection
- **CORS Configuration**: Controlled cross-origin resource sharing
- **Protected Routes**: Backend and frontend route protection

## 📱 Mobile Responsiveness

The application is fully responsive and optimized for:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (< 768px)

## 🎯 Key Achievements

### Problem Solutions

1. **Low Transaction Fees**: 1% fee with $0.50 minimum - affordable for all users
2. **Simple Onboarding**: Quick registration with email verification
3. **Financial Inclusion**: No bank account required - internal wallet system
4. **Security**: Multi-layer security with JWT, password hashing, and CORS
5. **Transparency**: Complete transaction history and real-time analytics

## 🚀 Deployment

### Backend Deployment (Example: Heroku)
```bash
heroku create your-app-name
heroku addons:create heroku-postgresql:hobby-dev
git push heroku main
heroku run flask db upgrade
```

### Frontend Deployment (Example: Netlify)
```bash
npm run build
# Deploy dist folder to Netlify
```

## 📝 Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:pass@localhost/money_transfer_db
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret-key
FLASK_ENV=development
FLASK_APP=run.py
```

### Frontend
The frontend uses the backend proxy configured in `package.json`:
```json
"proxy": "http://localhost:5000"
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

- Sylvia Malala

## 🙏 Acknowledgments

- Flask documentation
- React documentation
- Redux Toolkit documentation
- PostgreSQL documentation

## 📞 Support

For support, email sylvia.malala@example.com or open an issue in the repository.

## 🔮 Future Enhancements

- Email notifications for transactions
- Two-factor authentication (2FA)
- Multi-currency support
- Transaction limits and spending controls
- Recurring payments
- Mobile app (React Native)
- Integration with external payment gateways
- Advanced fraud detection
- Exporting transaction reports (PDF, CSV)
- Scheduled transfers
