import uuid
from extensions import db
from datetime import datetime


class StudentProgress(db.Model):
    __tablename__ = "student_progress"

    id             = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id     = db.Column(db.String(36), db.ForeignKey("users.id"),   nullable=False)
    module_id      = db.Column(db.String(36), db.ForeignKey("modules.id"), nullable=False)
    score_percent  = db.Column(db.Float, default=0.0)
    time_spent_mins= db.Column(db.Integer, default=0)
    status         = db.Column(db.String(20), default="not_started")  # not_started | in_progress | completed
    attempted_at   = db.Column(db.DateTime, default=datetime.utcnow)

    student = db.relationship("User",   back_populates="progress")
    module  = db.relationship("Module", back_populates="progress_logs")

    def to_dict(self):
        return {
            "id":              self.id,
            "student_id":      self.student_id,
            "module_id":       self.module_id,
            "score_percent":   self.score_percent,
            "time_spent_mins": self.time_spent_mins,
            "status":          self.status,
            "attempted_at":    self.attempted_at.isoformat()
        }


class AnswerLog(db.Model):
    __tablename__ = "answer_logs"

    id           = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id   = db.Column(db.String(36), db.ForeignKey("users.id"),     nullable=False)
    question_id  = db.Column(db.String(36), db.ForeignKey("questions.id"), nullable=False)
    given_answer = db.Column(db.String(500))
    is_correct   = db.Column(db.Boolean, default=False)
    answered_at  = db.Column(db.DateTime, default=datetime.utcnow)

    student  = db.relationship("User",     back_populates="answer_logs")
    question = db.relationship("Question", back_populates="answer_logs")

    def to_dict(self):
        return {
            "id":          self.id,
            "student_id":  self.student_id,
            "question_id": self.question_id,
            "is_correct":  self.is_correct,
            "answered_at": self.answered_at.isoformat()
        }


class Recommendation(db.Model):
    __tablename__ = "recommendations"

    id             = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id     = db.Column(db.String(36), db.ForeignKey("users.id"),   nullable=False)
    module_id      = db.Column(db.String(36), db.ForeignKey("modules.id"), nullable=False)
    reason         = db.Column(db.Text)
    priority_score = db.Column(db.Float, default=0.0)  # Higher = more urgent to fix
    is_dismissed   = db.Column(db.Boolean, default=False)
    created_at     = db.Column(db.DateTime, default=datetime.utcnow)

    student = db.relationship("User",   back_populates="recommendations")
    module  = db.relationship("Module", back_populates="recommendations")

    def to_dict(self):
        return {
            "id":             self.id,
            "student_id":     self.student_id,
            "module_id":      self.module_id,
            "module_title":   self.module.title if self.module else None,
            "reason":         self.reason,
            "priority_score": self.priority_score,
            "is_dismissed":   self.is_dismissed,
            "created_at":     self.created_at.isoformat()
        }


class TeacherClass(db.Model):
    __tablename__ = "teacher_classes"

    id         = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    teacher_id = db.Column(db.String(36), db.ForeignKey("users.id"),     nullable=False)
    student_id = db.Column(db.String(36), db.ForeignKey("users.id"),     nullable=False)
    subject_id = db.Column(db.String(36), db.ForeignKey("subjects.id"),  nullable=False)

    user    = db.relationship("User",    back_populates="teacher_classes", foreign_keys=[teacher_id])
    subject = db.relationship("Subject", back_populates="teacher_classes")