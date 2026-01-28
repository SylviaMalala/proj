from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.wallet import Wallet
from app.models.transaction import Transaction

bp = Blueprint('wallets', __name__)

@bp.route('/', methods=['GET'])
@jwt_required()
def get_wallet():
    """Get current user's wallet"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or not user.wallet:
            return jsonify({'error': 'Wallet not found'}), 404
        
        return jsonify({'wallet': user.wallet.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/deposit', methods=['POST'])
@jwt_required()
def deposit_funds():
    """Add funds to wallet"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or not user.wallet:
            return jsonify({'error': 'Wallet not found'}), 404
        
        data = request.get_json()
        
        if not data.get('amount'):
            return jsonify({'error': 'Amount is required'}), 400
        
        amount = float(data['amount'])
        
        if amount <= 0:
            return jsonify({'error': 'Amount must be greater than 0'}), 400
        
        # Update wallet balance
        user.wallet.balance += amount
        
        # Create transaction record
        import uuid
        transaction = Transaction(
            sender_id=user.id,
            receiver_id=user.id,
            amount=amount,
            transaction_type='deposit',
            status='completed',
            description=data.get('description', 'Deposit to wallet'),
            reference=f"DEP-{uuid.uuid4().hex[:12].upper()}"
        )
        
        db.session.add(transaction)
        db.session.commit()
        
        return jsonify({
            'message': 'Funds deposited successfully',
            'wallet': user.wallet.to_dict(),
            'transaction': transaction.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/balance', methods=['GET'])
@jwt_required()
def get_balance():
    """Get wallet balance"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or not user.wallet:
            return jsonify({'error': 'Wallet not found'}), 404
        
        return jsonify({
            'balance': str(user.wallet.balance),
            'currency': user.wallet.currency
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
