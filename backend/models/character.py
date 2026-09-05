"""
Character Model
===============
Representa um personagem criado pelo usuário.
"""

from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class Character(db.Model):
    """Modelo de personagem."""
    __tablename__ = 'characters'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, default='')
    backstory = db.Column(db.Text, default='')
    traits = db.Column(db.Text, default='')  # JSON string
    world_id = db.Column(db.Integer, db.ForeignKey('worlds.id'), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self) -> dict:
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'backstory': self.backstory,
            'traits': self.traits,
            'world_id': self.world_id,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }
