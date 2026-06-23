import uuid
from extensions import db


class Subject(db.Model):
    __tablename__ = "subjects"

    id          = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name        = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text)
    total_marks = db.Column(db.Integer, default=100)

    modules         = db.relationship("Module",       back_populates="subject", lazy="dynamic")
    teacher_classes = db.relationship("TeacherClass", back_populates="subject", lazy="dynamic")

    def to_dict(self):
        return {
            "id":          self.id,
            "name":        self.name,
            "description": self.description,
            "total_marks": self.total_marks
        }


class Module(db.Model):
    __tablename__ = "modules"

    id          = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    subject_id  = db.Column(db.String(36), db.ForeignKey("subjects.id"), nullable=False)
    title       = db.Column(db.String(200), nullable=False)
    order_index = db.Column(db.Integer, default=0)
    difficulty  = db.Column(db.String(20), default="medium")  # easy | medium | hard

    subject         = db.relationship("Subject",         back_populates="modules")
    assessments     = db.relationship("Assessment",      back_populates="module",  lazy="dynamic")
    progress_logs   = db.relationship("StudentProgress", back_populates="module",  lazy="dynamic")
    recommendations = db.relationship("Recommendation",  back_populates="module",  lazy="dynamic")

    def to_dict(self):
        return {
            "id":          self.id,
            "subject_id":  self.subject_id,
            "title":       self.title,
            "order_index": self.order_index,
            "difficulty":  self.difficulty,
            "assessments": [a.to_dict() for a in self.assessments]
        }


class Assessment(db.Model):
    __tablename__ = "assessments"

    id              = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    module_id       = db.Column(db.String(36), db.ForeignKey("modules.id"), nullable=False)
    title           = db.Column(db.String(200), nullable=False)
    total_questions = db.Column(db.Integer, default=10)

    module    = db.relationship("Module",    back_populates="assessments")
    questions = db.relationship("Question",  back_populates="assessment", lazy="dynamic")

    def to_dict(self):
        return {
            "id":              self.id,
            "module_id":       self.module_id,
            "title":           self.title,
            "total_questions": self.total_questions
        }


class Question(db.Model):
    __tablename__ = "questions"

    id             = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    assessment_id  = db.Column(db.String(36), db.ForeignKey("assessments.id"), nullable=False)
    question_text  = db.Column(db.Text, nullable=False)
    correct_answer = db.Column(db.String(500), nullable=False)
    sub_topic      = db.Column(db.String(120))  # Powers the Gap-to-Goal engine

    assessment  = db.relationship("Assessment", back_populates="questions")
    answer_logs = db.relationship("AnswerLog",  back_populates="question", lazy="dynamic")

    def to_dict(self):
        return {
            "id":            self.id,
            "assessment_id": self.assessment_id,
            "question_text": self.question_text,
            "sub_topic":     self.sub_topic
        }