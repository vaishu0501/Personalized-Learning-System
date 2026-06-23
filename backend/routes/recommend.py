from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import User, Module, StudentProgress, Recommendation, AnswerLog

recommend_bp = Blueprint("recommend", __name__)

@recommend_bp.route("/my", methods=["GET"])
@jwt_required()
def get_my_recommendations():
    identity = get_jwt_identity()
    student_id = identity["id"]

    # 1. Fetch active recommendations from the DB
    recs = Recommendation.query.filter_by(student_id=student_id, is_dismissed=False).all()

    # 2. If no recommendations, automatically run a "Gap-to-Goal" analysis to generate them
    if not recs:
        # Check student progress
        progress_records = StudentProgress.query.filter_by(student_id=student_id).all()
        
        # If no progress at all, let's create a welcoming recommendation to kick off learning
        if not progress_records:
            first_module = Module.query.order_by(Module.order_index).first()
            if first_module:
                welcome_rec = Recommendation(
                    student_id=student_id,
                    module_id=first_module.id,
                    reason="Recommended to take your first diagnostic test to establish a baseline.",
                    priority_score=50.0,
                    is_dismissed=False
                )
                db.session.add(welcome_rec)
                db.session.commit()
                recs = [welcome_rec]
        else:
            # Check modules where score_percent is less than 75%
            for progress in progress_records:
                if progress.score_percent < 75.0:
                    module = Module.query.get(progress.module_id)
                    if not module: continue

                    # Analyze answer logs to find weak subtopics
                    logs = AnswerLog.query.filter_by(student_id=student_id, is_correct=False).all()
                    weak_topics = []
                    for log in logs:
                        if log.question and log.question.assessment.module_id == module.id:
                            if log.question.sub_topic and log.question.sub_topic not in weak_topics:
                                weak_topics.append(log.question.sub_topic)
                    
                    reason_sub = f" struggling with: {', '.join(weak_topics)}" if weak_topics else ""
                    reason = f"Current score is {progress.score_percent}% (Target: 75%).{reason_sub}"
                    priority_score = round(75.0 - progress.score_percent, 1)

                    # Avoid duplicate active recommendations
                    existing = Recommendation.query.filter_by(
                        student_id=student_id, 
                        module_id=module.id, 
                        is_dismissed=False
                    ).first()
                    
                    if not existing:
                        new_rec = Recommendation(
                            student_id=student_id,
                            module_id=module.id,
                            reason=reason,
                            priority_score=priority_score,
                            is_dismissed=False
                        )
                        db.session.add(new_rec)
            
            db.session.commit()
            recs = Recommendation.query.filter_by(student_id=student_id, is_dismissed=False).all()

    return jsonify({
        "recommendations": [r.to_dict() for r in recs]
    }), 200

@recommend_bp.route("/dismiss/<id>", methods=["PATCH"])
@jwt_required()
def dismiss_recommendation(id):
    identity = get_jwt_identity()
    student_id = identity["id"]

    rec = Recommendation.query.filter_by(id=id, student_id=student_id).first()
    if not rec:
        return jsonify({"error": "Recommendation not found"}), 404

    rec.is_dismissed = True
    db.session.commit()

    return jsonify({
        "message": "Recommendation dismissed successfully",
        "id": id
    }), 200
