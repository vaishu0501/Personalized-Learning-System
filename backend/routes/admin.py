from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import User, Subject, TeacherClass

admin_bp = Blueprint("admin", __name__)

def require_admin(identity):
    if identity["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403
    return None

@admin_bp.route("/stats", methods=["GET"])
@jwt_required()
def admin_stats():
    identity = get_jwt_identity()
    err = require_admin(identity)
    if err: return err

    total_students = User.query.filter_by(role="student").count()
    total_teachers = User.query.filter_by(role="teacher").count()
    total_subjects = Subject.query.count()

    return jsonify({
        "total_students": total_students,
        "total_teachers": total_teachers,
        "total_subjects": total_subjects
    }), 200

@admin_bp.route("/users", methods=["GET"])
@jwt_required()
def list_users():
    identity = get_jwt_identity()
    err = require_admin(identity)
    if err: return err

    users = User.query.all()
    return jsonify({
        "users": [u.to_dict() for u in users]
    }), 200

@admin_bp.route("/users/<id>", methods=["DELETE"])
@jwt_required()
def delete_user(id):
    identity = get_jwt_identity()
    err = require_admin(identity)
    if err: return err

    user = User.query.get(id)
    if not user:
        return jsonify({"error": "User not found"}), 404

    # Prevent deleting oneself
    if user.id == identity["id"]:
        return jsonify({"error": "Cannot delete your own admin account"}), 400

    db.session.delete(user)
    db.session.commit()

    return jsonify({"message": "User deleted successfully", "id": id}), 200

@admin_bp.route("/subjects", methods=["POST"])
@jwt_required()
def create_subject():
    identity = get_jwt_identity()
    err = require_admin(identity)
    if err: return err

    data = request.get_json()
    if not data.get("name"):
        return jsonify({"error": "Subject name is required"}), 400

    subject = Subject(
        name=data["name"],
        description=data.get("description", ""),
        total_marks=data.get("total_marks", 100)
    )
    db.session.add(subject)
    db.session.commit()

    return jsonify({"subject": subject.to_dict(), "message": "Subject created successfully"}), 201

@admin_bp.route("/subjects", methods=["GET"])
@jwt_required()
def list_subjects():
    # Helper endpoint for dropdowns and display
    subjects = Subject.query.all()
    return jsonify({
        "subjects": [s.to_dict() for s in subjects]
    }), 200

@admin_bp.route("/subjects/<id>", methods=["DELETE"])
@jwt_required()
def delete_subject(id):
    identity = get_jwt_identity()
    err = require_admin(identity)
    if err: return err

    subject = Subject.query.get(id)
    if not subject:
        return jsonify({"error": "Subject not found"}), 404

    db.session.delete(subject)
    db.session.commit()

    return jsonify({"message": "Subject deleted successfully", "id": id}), 200

@admin_bp.route("/assign", methods=["POST"])
@jwt_required()
def assign_teacher():
    identity = get_jwt_identity()
    err = require_admin(identity)
    if err: return err

    data = request.get_json()
    teacher_id = data.get("teacher_id")
    student_id = data.get("student_id")
    subject_id = data.get("subject_id")

    if not teacher_id or not student_id or not subject_id:
        return jsonify({"error": "Teacher, Student, and Subject are all required"}), 400

    # Verify entities exist
    teacher = User.query.filter_by(id=teacher_id, role="teacher").first()
    student = User.query.filter_by(id=student_id, role="student").first()
    subject = Subject.query.get(subject_id)

    if not teacher:
        return jsonify({"error": "Teacher not found"}), 404
    if not student:
        return jsonify({"error": "Student not found"}), 404
    if not subject:
        return jsonify({"error": "Subject not found"}), 404

    # Check for existing assignment
    existing = TeacherClass.query.filter_by(
        teacher_id=teacher_id,
        student_id=student_id,
        subject_id=subject_id
    ).first()

    if existing:
        return jsonify({"error": "Assignment already exists"}), 409

    assignment = TeacherClass(
        teacher_id=teacher_id,
        student_id=student_id,
        subject_id=subject_id
    )
    db.session.add(assignment)
    db.session.commit()

    return jsonify({
        "assignment": {
            "id": assignment.id,
            "teacher": teacher.name,
            "student": student.name,
            "subject": subject.name
        },
        "message": "Assigned successfully"
    }), 201

@admin_bp.route("/assignments", methods=["GET"])
@jwt_required()
def list_assignments():
    identity = get_jwt_identity()
    err = require_admin(identity)
    if err: return err

    assignments = TeacherClass.query.all()
    result = []
    for a in assignments:
        teacher = User.query.get(a.teacher_id)
        student = User.query.get(a.student_id)
        subject = Subject.query.get(a.subject_id)
        
        result.append({
            "id": a.id,
            "teacher_id": a.teacher_id,
            "teacher_name": teacher.name if teacher else "Unknown",
            "student_id": a.student_id,
            "student_name": student.name if student else "Unknown",
            "subject_id": a.subject_id,
            "subject_name": subject.name if subject else "Unknown"
        })

    return jsonify({"assignments": result}), 200
