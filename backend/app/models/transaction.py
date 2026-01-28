from datetime import datetime
from app import db

class Transaction(db.Model):
    __tablename__ = 'transactions'
    
    id = db.Column(db.Integer, primary_key=True)
    sender_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    receiver_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    amount = db.Column(db.Numeric(15, 2), nullable=False)
    transaction_type = db.Column(db.String(20), nullable=False)  # 'transfer', 'deposit', 'withdrawal'
    status = db.Column(db.String(20), default='completed', nullable=False)  # 'pending', 'completed', 'failed'
    description = db.Column(db.String(255))
    transaction_fee = db.Column(db.Numeric(10, 2), default=0.00)
    reference = db.Column(db.String(100), unique=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    
    def to_dict(self):
        """Convert transaction object to dictionary"""
        return {
            'id': self.id,
            'sender_id': self.sender_id,
            'receiver_id': self.receiver_id,
            'amount': str(self.amount),
            'transaction_type': self.transaction_type,
            'status': self.status,
            'description': self.description,
            'transaction_fee': str(self.transaction_fee),
            'reference': self.reference,
            'created_at': self.created_at.isoformat(),
            'sender': self.sender.username if self.sender else None,
            'receiver': self.receiver.username if self.receiver else None
        }
    
    @staticmethod
    def calculate_fee(amount):
        """Calculate transaction fee (1% with minimum $0.50)"""
        fee = float(amount) * 0.01
        return max(fee, 0.50)
    
    def __repr__(self):
        return f'<Transaction {self.reference}>'
