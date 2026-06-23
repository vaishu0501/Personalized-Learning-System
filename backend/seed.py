import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app
from extensions import db, bcrypt
from models import User, Subject, Module, Assessment, Question

app = create_app()

with app.app_context():
    print("Clearing database...")
    db.drop_all()
    db.create_all()

    print("Seeding database...")
    
    # 1. Users
    admin = User(
        name="Admin User",
        email="admin@example.com",
        password_hash=bcrypt.generate_password_hash("AdminPass123!").decode("utf-8"),
        role="admin"
    )
    teacher = User(
        name="Teacher Jane",
        email="teacher@example.com",
        password_hash=bcrypt.generate_password_hash("TeacherPass123!").decode("utf-8"),
        role="teacher"
    )
    student1 = User(
        name="Student Alex",
        email="student1@example.com",
        password_hash=bcrypt.generate_password_hash("StudentPass123!").decode("utf-8"),
        role="student"
    )
    student2 = User(
        name="Student Bobby",
        email="student2@example.com",
        password_hash=bcrypt.generate_password_hash("StudentPass123!").decode("utf-8"),
        role="student"
    )
    
    db.session.add_all([admin, teacher, student1, student2])
    db.session.flush() # Generate IDs

    # 2. Subjects
    math = Subject(name="Mathematics", description="Algebra, Calculus, and Geometry fundamentals", total_marks=100)
    science = Subject(name="Science", description="Physics, Chemistry, and Biology essentials", total_marks=100)
    
    db.session.add_all([math, science])
    db.session.flush()

    # 3. Modules
    algebra = Module(subject_id=math.id, title="Algebra Essentials", order_index=1, difficulty="medium")
    geometry = Module(subject_id=math.id, title="Geometry Basics", order_index=2, difficulty="easy")
    physics = Module(subject_id=science.id, title="Newtonian Mechanics", order_index=1, difficulty="hard")
    
    db.session.add_all([algebra, geometry, physics])
    db.session.flush()

    # 4. Assessments
    alg_assess = Assessment(module_id=algebra.id, title="Algebra Essentials Practice Test", total_questions=2)
    geo_assess = Assessment(module_id=geometry.id, title="Geometry Basics Practice Test", total_questions=2)
    phy_assess = Assessment(module_id=physics.id, title="Newtonian Mechanics Practice Test", total_questions=2)

    db.session.add_all([alg_assess, geo_assess, phy_assess])
    db.session.flush()

    # 5. Questions
    # Algebra
    db.session.add(Question(
        assessment_id=alg_assess.id,
        question_text="Solve for x: 2x + 5 = 15",
        correct_answer="5",
        sub_topic="Linear Equations"
    ))
    db.session.add(Question(
        assessment_id=alg_assess.id,
        question_text="Find the value of y: y^2 = 16",
        correct_answer="4 or -4",
        sub_topic="Quadratic Equations"
    ))

    # Geometry
    db.session.add(Question(
        assessment_id=geo_assess.id,
        question_text="What is the sum of angles in a triangle (in degrees)?",
        correct_answer="180",
        sub_topic="Triangles"
    ))
    db.session.add(Question(
        assessment_id=geo_assess.id,
        question_text="Calculate area of rectangle with width=5, height=10",
        correct_answer="50",
        sub_topic="Area and Perimeter"
    ))

    # Physics
    db.session.add(Question(
        assessment_id=phy_assess.id,
        question_text="What is the acceleration due to gravity on Earth (approx. in m/s^2)?",
        correct_answer="9.8",
        sub_topic="Gravity"
    ))
    db.session.add(Question(
        assessment_id=phy_assess.id,
        question_text="State Newton's Second Law: F = ?",
        correct_answer="ma",
        sub_topic="Laws of Motion"
    ))

    db.session.commit()
    print("Database seeded successfully with Users, Subjects, Modules, Assessments, and Questions!")
