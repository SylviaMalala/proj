from datetime import datetime
from app import db

class Wallet(db.Model):
    __tablename__ = 'wallets'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    balance = db.Column(db.Numeric(15, 2), default=0.00, nullable=False)
    currency = db.Column(db.String(3), default='USD', nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Convert wallet object to dictionary"""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'balance': str(self.balance),
            'currency': self.currency,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
    
    def get_analytics(self):
        """Get wallet analytics"""
        from app.models.transaction import Transaction
        
        sent = Transaction.query.filter_by(sender_id=self.user_id).all()
        received = Transaction.query.filter_by(receiver_id=self.user_id, 
                                               transaction_type='transfer').all()
        deposits = Transaction.query.filter_by(receiver_id=self.user_id, 
                                               transaction_type='deposit').all()
        
        total_sent = sum(t.amount for t in sent)
        total_received = sum(t.amount for t in received)
        total_deposited = sum(t.amount for t in deposits)
        
        return {
            'current_balance': str(self.balance),
            'total_sent': str(total_sent),
            'total_received': str(total_received),
            'total_deposited': str(total_deposited),
            'transaction_count': len(sent) + len(received) + len(deposits),
            'sent_count': len(sent),
            'received_count': len(received),
            'deposit_count': len(deposits)
        }
    
    def __repr__(self):
        return f'<Wallet {self.id} - Balance: {self.balance}>'
