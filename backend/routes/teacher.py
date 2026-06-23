from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import User, Subject, Module, StudentProgress, TeacherClass, Assessment, Question

teacher_bp = Blueprint("teacher", __name__)


def require_teacher(identity):
    if identity["role"] not in ["teacher", "admin"]:
        return jsonify({"error": "Teacher access required"}), 403
    return None


@teacher_bp.route("/students", methods=["GET"])
@jwt_required()
def get_my_students():
    identity = get_jwt_identity()
    err = require_teacher(identity)
    if err: return err

    classes = TeacherClass.query.filter_by(teacher_id=identity["id"]).all()
    student_ids = list({c.student_id for c in classes})
    students = User.query.filter(User.id.in_(student_ids)).all()
    return jsonify({"students": [s.to_dict() for s in students]}), 200


@teacher_bp.route("/student/<student_id>/performance", methods=["GET"])
@jwt_required()
def student_performance(student_id):
    identity = get_jwt_identity()
    err = require_teacher(identity)
    if err: return err

    student = User.query.get(student_id)
    if not student:
        return jsonify({"error": "Student not found"}), 404

    progress_records = StudentProgress.query.filter_by(student_id=student_id).all()

    # Build subject-wise breakdown
    subject_map = {}
    for p in progress_records:
        module  = Module.query.get(p.module_id)
        if not module: continue
        subject = module.subject
        sid     = subject.id

        if sid not in subject_map:
            subject_map[sid] = {
                "subject_id":   sid,
                "subject_name": subject.name,
                "modules":      []
            }
        subject_map[sid]["modules"].append({
            "module_id":    module.id,
            "module_title": module.title,
            "score":        p.score_percent,
            "status":       p.status,
            "difficulty":   module.difficulty
        })

    # Flag weak modules (score < 50%)
    summary = []
    for sid, data in subject_map.items():
        scores    = [m["score"] for m in data["modules"]]
        avg_score = round(sum(scores) / len(scores), 1) if scores else 0
        weak      = [m for m in data["modules"] if m["score"] < 50]
        summary.append({
            **data,
            "avg_score":    avg_score,
            "weak_modules": weak,
            "needs_attention": len(weak) > 0
        })

    return jsonify({
        "student":  student.to_dict(),
        "subjects": summary
    }), 200


@teacher_bp.route("/class/overview", methods=["GET"])
@jwt_required()
def class_overview():
    identity = get_jwt_identity()
    err = require_teacher(identity)
    if err: return err

    classes    = TeacherClass.query.filter_by(teacher_id=identity["id"]).all()
    student_ids = list({c.student_id for c in classes})

    if not student_ids:
        return jsonify({"overview": [], "class_avg": 0}), 200

    all_progress = StudentProgress.query.filter(
        StudentProgress.student_id.in_(student_ids)
    ).all()

    student_avgs = {}
    for p in all_progress:
        if p.student_id not in student_avgs:
            student_avgs[p.student_id] = []
        student_avgs[p.student_id].append(p.score_percent)

    overview = []
    for sid in student_ids:
        student = User.query.get(sid)
        scores  = student_avgs.get(sid, [])
        avg     = round(sum(scores) / len(scores), 1) if scores else 0
        overview.append({
            "student_id":   sid,
            "student_name": student.name if student else "Unknown",
            "avg_score":    avg,
            "modules_done": len(scores),
            "at_risk":      avg < 50 and len(scores) > 0
        })

    class_avg = (
        round(sum(o["avg_score"] for o in overview) / len(overview), 1)
        if overview else 0
    )

    return jsonify({"overview": overview, "class_avg": class_avg}), 200


@teacher_bp.route("/module", methods=["POST"])
@jwt_required()
def create_module():
    identity = get_jwt_identity()
    err = require_teacher(identity)
    if err: return err

    data = request.get_json()
    required = ["subject_id", "title", "difficulty"]
    missing  = [f for f in required if not data.get(f)]
    if missing:
        return jsonify({"error": f"Missing: {', '.join(missing)}"}), 400

    if data["difficulty"] not in ["easy", "medium", "hard"]:
        return jsonify({"error": "difficulty must be easy, medium, or hard"}), 400

    last = Module.query.filter_by(subject_id=data["subject_id"])\
                       .order_by(Module.order_index.desc()).first()
    order = (last.order_index + 1) if last else 1

    module = Module(
        subject_id=data["subject_id"],
        title=data["title"],
        difficulty=data["difficulty"],
        order_index=order
    )
    db.session.add(module)
    db.session.commit()
    return jsonify({"module": module.to_dict()}), 201


@teacher_bp.route("/module/<module_id>/assessment", methods=["POST"])
@jwt_required()
def create_assessment(module_id):
    identity = get_jwt_identity()
    err = require_teacher(identity)
    if err: return err

    data = request.get_json()
    if not data.get("title") or not data.get("questions"):
        return jsonify({"error": "title and questions required"}), 400

    assessment = Assessment(
        module_id=module_id,
        title=data["title"],
        total_questions=len(data["questions"])
    )
    db.session.add(assessment)
    db.session.flush()

    for q in data["questions"]:
        question = Question(
            assessment_id=assessment.id,
            question_text=q["question_text"],
            correct_answer=q["correct_answer"],
            sub_topic=q.get("sub_topic", "General")
        )
        db.session.add(question)

    db.session.commit()
    return jsonify({"assessment": assessment.to_dict()}), 201


@teacher_bp.route("/assign-recommendation", methods=["POST"])
@jwt_required()
def assign_recommendation():
    identity = get_jwt_identity()
    err = require_teacher(identity)
    if err: return err

    data = request.get_json()
    student_id = data.get("student_id")
    module_id = data.get("module_id")
    reason = data.get("reason", "Revision assigned directly by your teacher.")

    if not student_id or not module_id:
        return jsonify({"error": "student_id and module_id are required"}), 400

    from models import Recommendation
    # Check if already exists
    existing = Recommendation.query.filter_by(
        student_id=student_id,
        module_id=module_id,
        is_dismissed=False
    ).first()

    if not existing:
        rec = Recommendation(
            student_id=student_id,
            module_id=module_id,
            reason=reason,
            priority_score=100.0,  # High priority since assigned by teacher
            is_dismissed=False
        )
        db.session.add(rec)
    else:
        existing.reason = reason
        existing.priority_score = 100.0

    db.session.commit()
    return jsonify({"message": "Revision assigned successfully"}), 200