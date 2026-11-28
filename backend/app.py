
import os

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename

from db import get_db_connection


app = Flask(__name__)
CORS(app)

# Resume upload settings
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024

ALLOWED_EXTENSIONS = {"pdf"}


def allowed_file(filename):
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


# ==========================================
# HOME API
# ==========================================

@app.route("/")
def home():
    return "AI Career & Placement Assistant API is Running!"


# ==========================================
# REGISTER API
# ==========================================

@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json() or {}

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({"message": "All fields are required"}), 400

    hashed_password = generate_password_hash(password)

    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO users (name, email, password)
            VALUES (%s, %s, %s)
            """,
            (name, email, hashed_password)
        )

        connection.commit()

        return jsonify({
            "message": "Registration successful"
        }), 201

    except Exception:
        connection.rollback()

        return jsonify({
            "message": "Email already exists or registration failed"
        }), 400

    finally:
        cursor.close()
        connection.close()


# ==========================================
# LOGIN API
# ==========================================

@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json() or {}

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({
            "message": "Email and password are required"
        }), 400

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT * FROM users WHERE email = %s",
            (email,)
        )

        user = cursor.fetchone()

        if user and check_password_hash(user["password"], password):
            return jsonify({
                "message": "Login successful",
                "user": {
                    "id": user["id"],
                    "name": user["name"],
                    "email": user["email"],
                    "role": user["role"]
                }
            }), 200

        return jsonify({
            "message": "Invalid email or password"
        }), 401

    finally:
        cursor.close()
        connection.close()


# ==========================================
# GET SKILLS API
# ==========================================

@app.route("/api/skills", methods=["GET"])
def get_skills():
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute("SELECT * FROM skills")
        return jsonify(cursor.fetchall()), 200

    finally:
        cursor.close()
        connection.close()


# ==========================================
# GET JOBS API
# ==========================================

@app.route("/api/jobs", methods=["GET"])
def get_jobs():
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute("SELECT * FROM jobs")
        return jsonify(cursor.fetchall()), 200

    finally:
        cursor.close()
        connection.close()


# ==========================================
# SAVE STUDENT SKILLS API
# ==========================================

@app.route("/api/student-skills", methods=["POST"])
def save_student_skills():
    data = request.get_json() or {}

    user_id = data.get("user_id")
    skills = data.get("skills", [])

    if not user_id or not isinstance(skills, list) or not skills:
        return jsonify({
            "message": "User ID and skills are required"
        }), 400

    for skill in skills:
        if not isinstance(skill, dict):
            return jsonify({"message": "Invalid skill data"}), 400

        if not skill.get("skill_id") or skill.get("proficiency") not in [
            "Beginner", "Intermediate", "Advanced"
        ]:
            return jsonify({
                "message": "Invalid skill or proficiency"
            }), 400

    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "SELECT id FROM users WHERE id = %s",
            (user_id,)
        )

        if not cursor.fetchone():
            return jsonify({"message": "Student not found"}), 404

        cursor.execute(
            "DELETE FROM student_skills WHERE user_id = %s",
            (user_id,)
        )

        for skill in skills:
            cursor.execute(
                """
                INSERT INTO student_skills
                (user_id, skill_id, proficiency)
                VALUES (%s, %s, %s)
                """,
                (
                    user_id,
                    skill["skill_id"],
                    skill["proficiency"]
                )
            )

        connection.commit()

        return jsonify({
            "message": "Student skills saved successfully!"
        }), 201

    except Exception as e:
        connection.rollback()
        return jsonify({"message": str(e)}), 500

    finally:
        cursor.close()
        connection.close()


# ==========================================
# AI JOB RECOMMENDATION API
# ==========================================

@app.route("/api/recommendations/<int:user_id>", methods=["GET"])
def recommend_jobs(user_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        query = """
            SELECT
                j.id,
                j.company_name,
                j.job_title,
                j.description,
                j.location,
                j.salary,
                j.job_type,
                COUNT(DISTINCT js.skill_id) AS total_required,
                COUNT(DISTINCT ss.skill_id) AS matched_skills

            FROM jobs j

            JOIN job_skills js
                ON j.id = js.job_id

            LEFT JOIN student_skills ss
                ON ss.skill_id = js.skill_id
                AND ss.user_id = %s

            GROUP BY
                j.id,
                j.company_name,
                j.job_title,
                j.description,
                j.location,
                j.salary,
                j.job_type

            ORDER BY
                (
                    COUNT(DISTINCT ss.skill_id) * 100.0 /
                    NULLIF(COUNT(DISTINCT js.skill_id), 0)
                ) DESC
        """

        cursor.execute(query, (user_id,))
        jobs = cursor.fetchall()

        for job in jobs:
            total = job["total_required"]
            matched = job["matched_skills"]

            job["match_percentage"] = (
                round(matched * 100 / total, 2)
                if total else 0
            )

        return jsonify(jobs), 200

    except Exception as e:
        return jsonify({"message": str(e)}), 500

    finally:
        cursor.close()
        connection.close()


# ==========================================
# SKILL GAP ANALYSIS API
# ==========================================

@app.route("/api/skill-gap/<int:user_id>/<int:job_id>", methods=["GET"])
def skill_gap_analysis(user_id, job_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute(
            """
            SELECT s.id, s.skill_name
            FROM student_skills ss
            JOIN skills s ON ss.skill_id = s.id
            WHERE ss.user_id = %s
            """,
            (user_id,)
        )

        student_skills = cursor.fetchall()

        cursor.execute(
            """
            SELECT s.id, s.skill_name
            FROM job_skills js
            JOIN skills s ON js.skill_id = s.id
            WHERE js.job_id = %s
            """,
            (job_id,)
        )

        required_skills = cursor.fetchall()

        student_ids = {
            skill["id"] for skill in student_skills
        }

        matched_skills = [
            skill for skill in required_skills
            if skill["id"] in student_ids
        ]

        missing_skills = [
            skill for skill in required_skills
            if skill["id"] not in student_ids
        ]

        total_required = len(required_skills)

        match_percentage = (
            round(len(matched_skills) * 100 / total_required, 2)
            if total_required else 0
        )

        return jsonify({
            "total_required": total_required,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "match_percentage": match_percentage
        }), 200

    except Exception as e:
        return jsonify({"message": str(e)}), 500

    finally:
        cursor.close()
        connection.close()


# ==========================================
# APPLICATIONS API
# ==========================================

# Apply for a job
@app.route("/api/applications", methods=["POST"])
def apply_for_job():
    data = request.get_json() or {}

    user_id = data.get("user_id")
    job_id = data.get("job_id")

    if not user_id or not job_id:
        return jsonify({
            "message": "User ID and Job ID are required"
        }), 400

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT id FROM users WHERE id = %s",
            (user_id,)
        )

        if not cursor.fetchone():
            return jsonify({"message": "Student not found"}), 404

        cursor.execute(
            "SELECT id FROM jobs WHERE id = %s",
            (job_id,)
        )

        if not cursor.fetchone():
            return jsonify({"message": "Job not found"}), 404

        cursor.execute(
            """
            SELECT id FROM applications
            WHERE user_id = %s AND job_id = %s
            """,
            (user_id, job_id)
        )

        if cursor.fetchone():
            return jsonify({
                "message": "Already applied for this job"
            }), 409

        cursor.execute(
            """
            INSERT INTO applications (user_id, job_id, status)
            VALUES (%s, %s, 'Applied')
            """,
            (user_id, job_id)
        )

        connection.commit()

        return jsonify({
            "message": "Application submitted successfully!"
        }), 201

    except Exception as e:
        connection.rollback()
        return jsonify({"message": str(e)}), 500

    finally:
        cursor.close()
        connection.close()


# Get applications of a student
@app.route("/api/applications/<int:user_id>", methods=["GET"])
def get_applications(user_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute(
            """
            SELECT
                a.id,
                a.user_id,
                a.job_id,
                a.status,
                a.applied_at,
                j.job_title,
                j.company_name,
                j.location,
                j.salary

            FROM applications a

            JOIN jobs j ON a.job_id = j.id

            WHERE a.user_id = %s

            ORDER BY a.applied_at DESC
            """,
            (user_id,)
        )

        applications = cursor.fetchall()

        for application in applications:
            if application.get("applied_at"):
                application["applied_at"] = str(
                    application["applied_at"]
                )

        return jsonify(applications), 200

    finally:
        cursor.close()
        connection.close()


# ==========================================
# RESUME API
# ==========================================

# Get uploaded resumes
@app.route("/api/resume/<int:user_id>", methods=["GET"])
def get_resume(user_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute(
            """
            SELECT id, user_id, file_name, uploaded_at
            FROM resumes
            WHERE user_id = %s
            ORDER BY uploaded_at DESC
            """,
            (user_id,)
        )

        resumes = cursor.fetchall()

        for resume in resumes:
            if resume.get("uploaded_at"):
                resume["uploaded_at"] = str(
                    resume["uploaded_at"]
                )

        return jsonify(resumes), 200

    finally:
        cursor.close()
        connection.close()


# Upload PDF resume
@app.route("/api/resume/upload", methods=["POST"])
def upload_resume():
    if "resume" not in request.files:
        return jsonify({
            "message": "Please select a PDF file"
        }), 400

    file = request.files["resume"]
    user_id = request.form.get("user_id")

    if not user_id:
        return jsonify({"message": "User ID required"}), 400

    if file.filename == "":
        return jsonify({"message": "No file selected"}), 400

    if not allowed_file(file.filename):
        return jsonify({
            "message": "Only PDF files are allowed"
        }), 400

    filename = secure_filename(file.filename)
    unique_name = f"{user_id}_{filename}"
    file_path = os.path.join(UPLOAD_FOLDER, unique_name)

    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "SELECT file_path FROM resumes WHERE user_id = %s",
            (user_id,)
        )

        old_resumes = cursor.fetchall()

        for old in old_resumes:
            old_path = old[0]

            if os.path.exists(old_path):
                os.remove(old_path)

        cursor.execute(
            "DELETE FROM resumes WHERE user_id = %s",
            (user_id,)
        )

        file.save(file_path)

        cursor.execute(
            """
            INSERT INTO resumes (user_id, file_name, file_path)
            VALUES (%s, %s, %s)
            """,
            (user_id, filename, file_path)
        )

        connection.commit()

        return jsonify({
            "message": "Resume uploaded successfully!"
        }), 201

    except Exception as e:
        connection.rollback()

        if os.path.exists(file_path):
            os.remove(file_path)

        return jsonify({"message": str(e)}), 500

    finally:
        cursor.close()
        connection.close()


# Download resume
@app.route("/api/resume/download/<int:resume_id>", methods=["GET"])
def download_resume(resume_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute(
            """
            SELECT file_name, file_path
            FROM resumes
            WHERE id = %s
            """,
            (resume_id,)
        )

        resume = cursor.fetchone()

    finally:
        cursor.close()
        connection.close()

    if not resume or not os.path.exists(resume["file_path"]):
        return jsonify({"message": "Resume not found"}), 404

    return send_from_directory(
        UPLOAD_FOLDER,
        os.path.basename(resume["file_path"]),
        as_attachment=True,
        download_name=resume["file_name"]
    )


# Delete resume
@app.route("/api/resume/delete/<int:resume_id>", methods=["DELETE"])
def delete_resume(resume_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT file_path FROM resumes WHERE id = %s",
            (resume_id,)
        )

        resume = cursor.fetchone()

        if not resume:
            return jsonify({"message": "Resume not found"}), 404

        cursor.execute(
            "DELETE FROM resumes WHERE id = %s",
            (resume_id,)
        )

        connection.commit()

        if os.path.exists(resume["file_path"]):
            os.remove(resume["file_path"])

        return jsonify({
            "message": "Resume deleted successfully!"
        }), 200

    except Exception as e:
        connection.rollback()
        return jsonify({"message": str(e)}), 500

    finally:
        cursor.close()
        connection.close()


# ==========================================
# INTERVIEW QUESTIONS API
# ==========================================

# Get interview questions
@app.route("/api/interview-questions", methods=["GET"])
def get_interview_questions():
    skill_id = request.args.get("skill_id")
    difficulty = request.args.get("difficulty")

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        query = """
            SELECT
                iq.id,
                iq.skill_id,
                iq.question,
                iq.difficulty,
                iq.answer,
                s.skill_name

            FROM interview_questions iq

            LEFT JOIN skills s
                ON iq.skill_id = s.id

            WHERE 1=1
        """

        params = []

        if skill_id:
            query += " AND iq.skill_id = %s"
            params.append(skill_id)

        if difficulty:
            if difficulty not in ["Easy", "Medium", "Hard"]:
                return jsonify({
                    "message": "Invalid difficulty"
                }), 400

            query += " AND iq.difficulty = %s"
            params.append(difficulty)

        query += " ORDER BY iq.id DESC"

        cursor.execute(query, tuple(params))

        questions = cursor.fetchall()

        return jsonify(questions), 200

    finally:
        cursor.close()
        connection.close()


# Add interview question
@app.route("/api/interview-questions", methods=["POST"])
def add_interview_question():
    data = request.get_json() or {}

    question = data.get("question")
    answer = data.get("answer")
    skill_id = data.get("skill_id")
    difficulty = data.get("difficulty", "Easy")

    if not question:
        return jsonify({
            "message": "Question is required"
        }), 400

    if difficulty not in ["Easy", "Medium", "Hard"]:
        return jsonify({
            "message": "Invalid difficulty"
        }), 400

    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO interview_questions
            (skill_id, question, difficulty, answer)
            VALUES (%s, %s, %s, %s)
            """,
            (skill_id, question, difficulty, answer)
        )

        connection.commit()

        return jsonify({
            "message": "Question added successfully!"
        }), 201

    except Exception as e:
        connection.rollback()
        return jsonify({"message": str(e)}), 500

    finally:
        cursor.close()
        connection.close()


# ==========================================
# ERROR HANDLERS
# ==========================================

@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "message": "File size must be 5 MB or less"
    }), 413


# ==========================================
# RUN SERVER
# ==========================================

if __name__ == "__main__":
    app.run(debug=True)
