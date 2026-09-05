"""
Creature Model
==============
Representa uma criatura criada pelo usuário.
"""

from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class Creature(db.Model):
    """Modelo de criatura."""
    __tablename__ = 'creatures'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, default='')
    habitat = db.Column(db.String(200), default='')
    behavior = db.Column(db.Text, default='')
    world_id = db.Column(db.Integer, db.ForeignKey('worlds.id'), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self) -> dict:
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'habitat': self.habitat,
            'behavior': self.behavior,
            'world_id': self.world_id,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }
