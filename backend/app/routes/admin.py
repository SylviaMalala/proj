from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.wallet import Wallet
from app.models.transaction import Transaction
from functools import wraps

bp = Blueprint('admin', __name__)

def admin_required():
    """Decorator to check if user is admin"""
    def wrapper(fn):
        @wraps(fn)
        @jwt_required()
        def decorator(*args, **kwargs):
            current_user_id = get_jwt_identity()
            user = User.query.get(current_user_id)
            
            if not user or not user.is_admin:
                return jsonify({'error': 'Admin access required'}), 403
            
            return fn(*args, **kwargs)
        return decorator
    return wrapper

@bp.route('/users', methods=['GET'])
@admin_required()
def get_all_users():
    """Get all users"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        pagination = User.query.order_by(User.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        users = [u.to_dict(include_wallet=True) for u in pagination.items]
        
        return jsonify({
            'users': users,
            'total': pagination.total,
            'pages': pagination.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/users/<int:user_id>', methods=['GET'])
@admin_required()
def get_user(user_id):
    """Get a specific user"""
    try:
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify({'user': user.to_dict(include_wallet=True)}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/users/<int:user_id>', methods=['PUT'])
@admin_required()
def update_user(user_id):
    """Update a user"""
    try:
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        data = request.get_json()
        
        # Update allowed fields
        if 'first_name' in data:
            user.first_name = data['first_name']
        if 'last_name' in data:
            user.last_name = data['last_name']
        if 'phone_number' in data:
            user.phone_number = data['phone_number']
        if 'is_active' in data:
            user.is_active = data['is_active']
        if 'is_admin' in data:
            user.is_admin = data['is_admin']
        
        db.session.commit()
        
        return jsonify({
            'message': 'User updated successfully',
            'user': user.to_dict(include_wallet=True)
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/users/<int:user_id>', methods=['DELETE'])
@admin_required()
def delete_user(user_id):
    """Delete a user"""
    try:
        current_user_id = get_jwt_identity()
        
        if user_id == current_user_id:
            return jsonify({'error': 'Cannot delete your own account'}), 400
        
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        db.session.delete(user)
        db.session.commit()
        
        return jsonify({'message': 'User deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/transactions', methods=['GET'])
@admin_required()
def get_all_transactions():
    """Get all transactions"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 50, type=int)
        
        pagination = Transaction.query.order_by(Transaction.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        transactions = [t.to_dict() for t in pagination.items]
        
        return jsonify({
            'transactions': transactions,
            'total': pagination.total,
            'pages': pagination.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/analytics', methods=['GET'])
@admin_required()
def get_analytics():
    """Get system-wide analytics"""
    try:
        # User statistics
        total_users = User.query.count()
        active_users = User.query.filter_by(is_active=True).count()
        
        # Wallet statistics
        total_wallets = Wallet.query.count()
        total_balance = db.session.query(db.func.sum(Wallet.balance)).scalar() or 0
        
        # Transaction statistics
        total_transactions = Transaction.query.count()
        total_transfers = Transaction.query.filter_by(transaction_type='transfer').count()
        total_deposits = Transaction.query.filter_by(transaction_type='deposit').count()
        
        # Revenue from fees
        total_fees = db.session.query(db.func.sum(Transaction.transaction_fee)).scalar() or 0
        
        # Recent transactions
        recent_transactions = Transaction.query.order_by(
            Transaction.created_at.desc()
        ).limit(10).all()
        
        return jsonify({
            'users': {
                'total': total_users,
                'active': active_users,
                'inactive': total_users - active_users
            },
            'wallets': {
                'total': total_wallets,
                'total_balance': str(total_balance)
            },
            'transactions': {
                'total': total_transactions,
                'transfers': total_transfers,
                'deposits': total_deposits
            },
            'revenue': {
                'total_fees': str(total_fees)
            },
            'recent_transactions': [t.to_dict() for t in recent_transactions]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/profit-trends', methods=['GET'])
@admin_required()
def get_profit_trends():
    """Get profit trends over time"""
    try:
        from sqlalchemy import func, extract
        from datetime import datetime, timedelta
        
        # Get transactions from the last 12 months
        one_year_ago = datetime.utcnow() - timedelta(days=365)
        
        monthly_fees = db.session.query(
            extract('year', Transaction.created_at).label('year'),
            extract('month', Transaction.created_at).label('month'),
            func.sum(Transaction.transaction_fee).label('total_fees'),
            func.count(Transaction.id).label('transaction_count')
        ).filter(
            Transaction.created_at >= one_year_ago,
            Transaction.transaction_type == 'transfer'
        ).group_by('year', 'month').order_by('year', 'month').all()
        
        trends = [
            {
                'year': int(row.year),
                'month': int(row.month),
                'total_fees': str(row.total_fees),
                'transaction_count': row.transaction_count
            }
            for row in monthly_fees
        ]
        
        return jsonify({'profit_trends': trends}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
