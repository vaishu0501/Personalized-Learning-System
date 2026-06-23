from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import User, Module, StudentProgress, Assessment, Question, AnswerLog
from datetime import datetime

student_bp = Blueprint("student", __name__)


def require_student(identity):
    if identity["role"] not in ["student", "admin"]:
        return jsonify({"error": "Student access required"}), 403
    return None


@student_bp.route("/dashboard", methods=["GET"])
@jwt_required()
def dashboard():
    identity = get_jwt_identity()
    err = require_student(identity)
    if err: return err

    student_id = identity["id"]

    # All progress records for this student
    progress_records = StudentProgress.query.filter_by(student_id=student_id).all()

    total_modules    = Module.query.count()
    completed        = [p for p in progress_records if p.status == "completed"]
    avg_score        = (
        sum(p.score_percent for p in completed) / len(completed)
        if completed else 0
    )

    # Subject-wise breakdown
    subject_scores = {}
    for p in progress_records:
        module = Module.query.get(p.module_id)
        if not module: continue
        subject = module.subject
        if subject.name not in subject_scores:
            subject_scores[subject.name] = {"scores": [], "subject_id": subject.id}
        subject_scores[subject.name]["scores"].append(p.score_percent)

    subject_summary = [
        {
            "subject":    name,
            "subject_id": data["subject_id"],
            "avg_score":  round(sum(data["scores"]) / len(data["scores"]), 1),
            "modules_attempted": len(data["scores"])
        }
        for name, data in subject_scores.items()
    ]

    return jsonify({
        "total_modules":    total_modules,
        "modules_completed": len(completed),
        "avg_score":        round(avg_score, 1),
        "subject_summary":  subject_summary
    }), 200


@student_bp.route("/progress", methods=["GET"])
@jwt_required()
def get_progress():
    identity   = get_jwt_identity()
    err = require_student(identity)
    if err: return err

    records = StudentProgress.query.filter_by(student_id=identity["id"]).all()
    return jsonify({"progress": [r.to_dict() for r in records]}), 200


@student_bp.route("/assessment/<assessment_id>/submit", methods=["POST"])
@jwt_required()
def submit_assessment(assessment_id):
    identity = get_jwt_identity()
    err = require_student(identity)
    if err: return err

    data       = request.get_json()
    answers    = data.get("answers", {})  # {question_id: given_answer}
    student_id = identity["id"]

    assessment = Assessment.query.get(assessment_id)
    if not assessment:
        return jsonify({"error": "Assessment not found"}), 404

    questions  = assessment.questions.all()
    correct    = 0
    logs       = []

    for q in questions:
        given     = answers.get(q.id, "")
        is_correct = given.strip().lower() == q.correct_answer.strip().lower()
        if is_correct:
            correct += 1
        logs.append(AnswerLog(
            student_id=student_id,
            question_id=q.id,
            given_answer=given,
            is_correct=is_correct
        ))

    db.session.add_all(logs)

    score_percent = (correct / len(questions) * 100) if questions else 0

    # Upsert StudentProgress
    progress = StudentProgress.query.filter_by(
        student_id=student_id,
        module_id=assessment.module_id
    ).first()

    if progress:
        progress.score_percent  = max(progress.score_percent, score_percent)
        progress.time_spent_mins += data.get("time_spent_mins", 0)
        progress.status          = "completed"
        progress.attempted_at    = datetime.utcnow()
    else:
        progress = StudentProgress(
            student_id=student_id,
            module_id=assessment.module_id,
            score_percent=score_percent,
            time_spent_mins=data.get("time_spent_mins", 0),
            status="completed"
        )
        db.session.add(progress)

    db.session.commit()

    return jsonify({
        "score_percent": round(score_percent, 1),
        "correct":       correct,
        "total":         len(questions),
        "message":       "Assessment submitted successfully"
    }), 200


@student_bp.route("/modules", methods=["GET"])
@jwt_required()
def get_modules():
    identity = get_jwt_identity()
    modules  = Module.query.order_by(Module.order_index).all()
    student_id = identity["id"]

    result = []
    for m in modules:
        progress = StudentProgress.query.filter_by(
            student_id=student_id,
            module_id=m.id
        ).first()
        d = m.to_dict()
        d["score_percent"] = progress.score_percent if progress else None
        d["status"]        = progress.status if progress else "not_started"
        result.append(d)

    return jsonify({"modules": result}), 200


@student_bp.route("/assessment/<assessment_id>", methods=["GET"])
@jwt_required()
def get_assessment(assessment_id):
    identity = get_jwt_identity()
    err = require_student(identity)
    if err: return err

    assessment = Assessment.query.get(assessment_id)
    if not assessment:
        return jsonify({"error": "Assessment not found"}), 404

    questions = assessment.questions.all()
    return jsonify({
        "assessment": assessment.to_dict(),
        "questions": [
            {
                "id":            q.id,
                "question_text": q.question_text,
                "sub_topic":     q.sub_topic,
                "correct_answer": q.correct_answer
            }
            for q in questions
        ]
    }), 200