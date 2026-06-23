import uuid
from extensions import db
from datetime import datetime


class User(db.Model):
    __tablename__ = "users"

    id            = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name          = db.Column(db.String(120), nullable=False)
    email         = db.Column(db.String(255), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role          = db.Column(db.String(20), nullable=False, default="student")  # student | teacher | admin
    created_at    = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    progress        = db.relationship("StudentProgress",  back_populates="student",  lazy="dynamic")
    answer_logs     = db.relationship("AnswerLog",        back_populates="student",  lazy="dynamic")
    recommendations = db.relationship("Recommendation",   back_populates="student",  lazy="dynamic")
    teacher_classes = db.relationship("TeacherClass",     back_populates="user",     lazy="dynamic", foreign_keys="TeacherClass.teacher_id")

    def to_dict(self):
        return {
            "id":         self.id,
            "name":       self.name,
            "email":      self.email,
            "role":       self.role,
            "created_at": self.created_at.isoformat()
        }