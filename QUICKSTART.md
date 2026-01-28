# Quick Start Guide

## 🚀 Get Started in 5 Minutes!

### Prerequisites Checklist
- [ ] Python 3.8+ installed
- [ ] Node.js 16+ installed
- [ ] PostgreSQL installed and running
- [ ] Terminal/Command line access

---

## Step 1: Clone & Setup Database (2 minutes)

```bash
# Navigate to project directory
cd /home/sylvia-malala/phase_4/proj

# Create PostgreSQL databases
createdb money_transfer_db
createdb money_transfer_test_db
```

---

## Step 2: Backend Setup (2 minutes)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Linux/Mac:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Initialize database
flask db init
flask db migrate -m "Initial migration"
flask db upgrade

# Start backend server
python run.py
```

✅ Backend running on http://localhost:5000

---

## Step 3: Frontend Setup (1 minute)

Open a **new terminal** window:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start frontend server
npm start
```

✅ Frontend running on http://localhost:3000

---

## Step 4: Create First User

### Option 1: Via Web Interface
1. Open http://localhost:3000
2. Click "Register here"
3. Fill in the form:
   - **Email**: your@email.com
   - **Username**: yourusername
   - **Password**: YourPassword123
   - **First Name**: Your
   - **Last Name**: Name
   - **Phone**: +1234567890
4. Click "Register"
5. You'll be redirected to your dashboard!

### Option 2: Via API (using curl)
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "username": "johndoe",
    "password": "password123",
    "first_name": "John",
    "last_name": "Doe",
    "phone_number": "+1234567890"
  }'
```

---

## Step 5: Create Admin User (Optional)

```bash
# In backend directory with venv activated
python

# Then in Python shell:
>>> from app import create_app, db
>>> from app.models.user import User
>>> from app.models.wallet import Wallet
>>> 
>>> app = create_app()
>>> with app.app_context():
...     admin = User(
...         email='admin@example.com',
...         username='admin',
...         first_name='Admin',
...         last_name='User',
...         phone_number='+1234567890',
...         is_admin=True
...     )
...     admin.set_password('admin123')
...     db.session.add(admin)
...     db.session.flush()
...     wallet = Wallet(user_id=admin.id)
...     db.session.add(wallet)
...     db.session.commit()
...     print("Admin created successfully!")
...
>>> exit()
```

---

## 🎉 You're Done!

### What You Can Do Now:

1. **Add Funds**
   - Go to Dashboard → Click "Add Funds"
   - Enter amount (e.g., 1000)
   - Click "Deposit Funds"

2. **Add a Beneficiary**
   - Click "Beneficiaries" in menu
   - Click "+ Add Beneficiary"
   - Search for a user
   - Add them as beneficiary

3. **Send Money**
   - Click "Send Money" in menu
   - Select beneficiary
   - Enter amount
   - Add description (optional)
   - Click "Send Money"

4. **View Analytics**
   - Dashboard shows all your stats
   - View transaction history
   - Check wallet balance

5. **Admin Dashboard** (if admin user)
   - Click "Admin" in menu
   - View all users and transactions
   - See system analytics
   - View profit trends

---

## 🧪 Run Tests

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

---

## 📱 Test on Mobile

1. Find your local IP address:
   ```bash
   # On Linux/Mac:
   ifconfig | grep "inet "
   # On Windows:
   ipconfig
   ```

2. Update frontend proxy in `package.json`:
   ```json
   "proxy": "http://YOUR_LOCAL_IP:5000"
   ```

3. Access from mobile browser:
   ```
   http://YOUR_LOCAL_IP:3000
   ```

---

## 🛑 Troubleshooting

### Backend won't start?
```bash
# Check if PostgreSQL is running
sudo service postgresql status

# Check if port 5000 is free
lsof -i :5000

# Activate virtual environment
source venv/bin/activate  # or venv\Scripts\activate on Windows
```

### Frontend won't start?
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Database errors?
```bash
# Drop and recreate databases
dropdb money_transfer_db
createdb money_transfer_db

# Re-run migrations
flask db upgrade
```

### Can't login?
- Check that backend is running (http://localhost:5000)
- Check browser console for errors (F12)
- Verify credentials are correct
- Try registering a new user

---

## 📚 Next Steps

- Read [README.md](README.md) for detailed documentation
- Check [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for API reference
- Explore the codebase
- Customize the app for your needs

---

## 💡 Pro Tips

1. **Use different terminals**: Run backend and frontend in separate terminals
2. **Keep venv activated**: Always activate venv before working on backend
3. **Check logs**: Backend shows detailed logs in terminal
4. **Use browser DevTools**: Press F12 to see frontend errors
5. **Save changes**: Changes auto-reload in both backend and frontend

---

## 🎯 Quick Commands Reference

```bash
# Backend
cd backend
source venv/bin/activate
python run.py
pytest

# Frontend
cd frontend
npm start
npm test

# Database
createdb money_transfer_db
flask db upgrade
flask db migrate -m "message"

# Git
git status
git add .
git commit -m "message"
git push
```

---

## Need Help?

- Check [README.md](README.md) for full documentation
- Review [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- Open an issue on GitHub
- Email: sylvia.malala@example.com

**Happy Coding! 🚀**
