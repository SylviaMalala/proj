from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.transaction import Transaction
from app.models.beneficiary import Beneficiary
from decimal import Decimal
import uuid

bp = Blueprint('transactions', __name__)

@bp.route('/', methods=['GET'])
@jwt_required()
def get_transactions():
    """Get user's transactions"""
    try:
        current_user_id = get_jwt_identity()
        
        # Get query parameters
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        transaction_type = request.args.get('type')
        
        # Build query
        sent_query = Transaction.query.filter_by(sender_id=current_user_id)
        received_query = Transaction.query.filter(
            Transaction.receiver_id == current_user_id,
            Transaction.sender_id != current_user_id
        )
        
        # Combine queries
        query = sent_query.union(received_query).order_by(Transaction.created_at.desc())
        
        # Filter by type if provided
        if transaction_type:
            query = query.filter_by(transaction_type=transaction_type)
        
        # Paginate
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        
        transactions = [t.to_dict() for t in pagination.items]
        
        return jsonify({
            'transactions': transactions,
            'total': pagination.total,
            'pages': pagination.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/send', methods=['POST'])
@jwt_required()
def send_money():
    """Send money to another user"""
    try:
        current_user_id = get_jwt_identity()
        sender = User.query.get(current_user_id)
        
        if not sender or not sender.wallet:
            return jsonify({'error': 'Sender wallet not found'}), 404
        
        data = request.get_json()
        
        # Validate required fields
        if not data.get('receiver_id') or not data.get('amount'):
            return jsonify({'error': 'Receiver ID and amount are required'}), 400
        
        receiver_id = data['receiver_id']
        amount = Decimal(str(data['amount']))
        
        if amount <= 0:
            return jsonify({'error': 'Amount must be greater than 0'}), 400
        
        # Get receiver
        receiver = User.query.get(receiver_id)
        
        if not receiver or not receiver.wallet:
            return jsonify({'error': 'Receiver not found'}), 404
        
        if receiver.id == sender.id:
            return jsonify({'error': 'Cannot send money to yourself'}), 400
        
        if not receiver.is_active:
            return jsonify({'error': 'Receiver account is not active'}), 400
        
        # Calculate transaction fee
        fee = Decimal(str(Transaction.calculate_fee(amount)))
        total_amount = amount + fee
        
        # Check sender balance
        if sender.wallet.balance < total_amount:
            return jsonify({'error': 'Insufficient funds'}), 400
        
        # Process transaction
        sender.wallet.balance -= total_amount
        receiver.wallet.balance += amount
        
        # Create transaction record
        transaction = Transaction(
            sender_id=sender.id,
            receiver_id=receiver.id,
            amount=amount,
            transaction_type='transfer',
            status='completed',
            description=data.get('description', f'Transfer to {receiver.username}'),
            transaction_fee=fee,
            reference=f"TRF-{uuid.uuid4().hex[:12].upper()}"
        )
        
        db.session.add(transaction)
        db.session.commit()
        
        return jsonify({
            'message': 'Money sent successfully',
            'transaction': transaction.to_dict(),
            'new_balance': str(sender.wallet.balance)
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/<int:transaction_id>', methods=['GET'])
@jwt_required()
def get_transaction(transaction_id):
    """Get a specific transaction"""
    try:
        current_user_id = get_jwt_identity()
        transaction = Transaction.query.get(transaction_id)
        
        if not transaction:
            return jsonify({'error': 'Transaction not found'}), 404
        
        # Check if user is part of the transaction
        if transaction.sender_id != current_user_id and transaction.receiver_id != current_user_id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        return jsonify({'transaction': transaction.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/summary', methods=['GET'])
@jwt_required()
def get_transaction_summary():
    """Get transaction summary"""
    try:
        current_user_id = get_jwt_identity()
        
        sent = Transaction.query.filter_by(sender_id=current_user_id).all()
        received = Transaction.query.filter(
            Transaction.receiver_id == current_user_id,
            Transaction.sender_id != current_user_id
        ).all()
        
        total_sent = sum(t.amount + t.transaction_fee for t in sent if t.transaction_type == 'transfer')
        total_received = sum(t.amount for t in received if t.transaction_type == 'transfer')
        total_fees = sum(t.transaction_fee for t in sent)
        
        return jsonify({
            'total_sent': str(total_sent),
            'total_received': str(total_received),
            'total_fees_paid': str(total_fees),
            'sent_count': len([t for t in sent if t.transaction_type == 'transfer']),
            'received_count': len(received),
            'recent_transactions': [t.to_dict() for t in (sent + received)[-10:]]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
