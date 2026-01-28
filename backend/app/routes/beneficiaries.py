from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.beneficiary import Beneficiary

bp = Blueprint('beneficiaries', __name__)

@bp.route('/', methods=['GET'])
@jwt_required()
def get_beneficiaries():
    """Get user's beneficiaries"""
    try:
        current_user_id = get_jwt_identity()
        beneficiaries = Beneficiary.query.filter_by(user_id=current_user_id).all()
        
        return jsonify({
            'beneficiaries': [b.to_dict() for b in beneficiaries]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/', methods=['POST'])
@jwt_required()
def add_beneficiary():
    """Add a new beneficiary"""
    try:
        current_user_id = get_jwt_identity()
        data = request.get_json()
        
        if not data.get('beneficiary_id'):
            return jsonify({'error': 'Beneficiary ID is required'}), 400
        
        beneficiary_id = data['beneficiary_id']
        
        # Check if beneficiary exists
        beneficiary_user = User.query.get(beneficiary_id)
        
        if not beneficiary_user:
            return jsonify({'error': 'Beneficiary user not found'}), 404
        
        if beneficiary_id == current_user_id:
            return jsonify({'error': 'Cannot add yourself as beneficiary'}), 400
        
        # Check if already added
        existing = Beneficiary.query.filter_by(
            user_id=current_user_id,
            beneficiary_id=beneficiary_id
        ).first()
        
        if existing:
            return jsonify({'error': 'Beneficiary already added'}), 400
        
        # Create beneficiary
        beneficiary = Beneficiary(
            user_id=current_user_id,
            beneficiary_id=beneficiary_id,
            nickname=data.get('nickname')
        )
        
        db.session.add(beneficiary)
        db.session.commit()
        
        return jsonify({
            'message': 'Beneficiary added successfully',
            'beneficiary': beneficiary.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/<int:beneficiary_id>', methods=['PUT'])
@jwt_required()
def update_beneficiary(beneficiary_id):
    """Update beneficiary nickname"""
    try:
        current_user_id = get_jwt_identity()
        beneficiary = Beneficiary.query.filter_by(
            id=beneficiary_id,
            user_id=current_user_id
        ).first()
        
        if not beneficiary:
            return jsonify({'error': 'Beneficiary not found'}), 404
        
        data = request.get_json()
        
        if 'nickname' in data:
            beneficiary.nickname = data['nickname']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Beneficiary updated successfully',
            'beneficiary': beneficiary.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/<int:beneficiary_id>', methods=['DELETE'])
@jwt_required()
def delete_beneficiary(beneficiary_id):
    """Remove a beneficiary"""
    try:
        current_user_id = get_jwt_identity()
        beneficiary = Beneficiary.query.filter_by(
            id=beneficiary_id,
            user_id=current_user_id
        ).first()
        
        if not beneficiary:
            return jsonify({'error': 'Beneficiary not found'}), 404
        
        db.session.delete(beneficiary)
        db.session.commit()
        
        return jsonify({'message': 'Beneficiary removed successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/search', methods=['GET'])
@jwt_required()
def search_users():
    """Search for users to add as beneficiaries"""
    try:
        current_user_id = get_jwt_identity()
        query = request.args.get('q', '')
        
        if not query:
            return jsonify({'error': 'Search query is required'}), 400
        
        # Search by username, email, or phone
        users = User.query.filter(
            db.or_(
                User.username.ilike(f'%{query}%'),
                User.email.ilike(f'%{query}%'),
                User.phone_number.ilike(f'%{query}%')
            ),
            User.id != current_user_id,
            User.is_active == True
        ).limit(10).all()
        
        return jsonify({
            'users': [{'id': u.id, 'username': u.username, 'email': u.email, 'name': f"{u.first_name} {u.last_name}"} for u in users]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
