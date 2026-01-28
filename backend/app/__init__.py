from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from config import config

db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()
bcrypt = Bcrypt()

def create_app(config_name='default'):
    app = Flask(__name__)
    app.config.from_object(config[config_name])
    
    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    bcrypt.init_app(app)
    CORS(app)
    
    # Register blueprints
    from app.routes import auth, users, admin, wallets, transactions, beneficiaries
    
    app.register_blueprint(auth.bp, url_prefix='/api/auth')
    app.register_blueprint(users.bp, url_prefix='/api/users')
    app.register_blueprint(admin.bp, url_prefix='/api/admin')
    app.register_blueprint(wallets.bp, url_prefix='/api/wallets')
    app.register_blueprint(transactions.bp, url_prefix='/api/transactions')
    app.register_blueprint(beneficiaries.bp, url_prefix='/api/beneficiaries')
    
    return app
