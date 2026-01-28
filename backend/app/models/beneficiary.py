from datetime import datetime
from app import db

class Beneficiary(db.Model):
    __tablename__ = 'beneficiaries'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    beneficiary_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    nickname = db.Column(db.String(50))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationship to get beneficiary details
    beneficiary_user = db.relationship('User', foreign_keys=[beneficiary_id])
    
    # Unique constraint to prevent duplicate beneficiaries
    __table_args__ = (
        db.UniqueConstraint('user_id', 'beneficiary_id', name='unique_user_beneficiary'),
    )
    
    def to_dict(self):
        """Convert beneficiary object to dictionary"""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'beneficiary_id': self.beneficiary_id,
            'nickname': self.nickname,
            'beneficiary_username': self.beneficiary_user.username,
            'beneficiary_email': self.beneficiary_user.email,
            'beneficiary_name': f"{self.beneficiary_user.first_name} {self.beneficiary_user.last_name}",
            'created_at': self.created_at.isoformat()
        }
    
    def __repr__(self):
        return f'<Beneficiary {self.nickname or self.beneficiary_id}>'
