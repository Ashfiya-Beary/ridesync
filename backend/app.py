
import sqlite3
import uuid

from flask import Flask, jsonify, request
from flask_cors import CORS

import logic
import simulator
from data import DATABASE_FILE, STOPS

app = Flask(__name__)
CORS(app)

BUS_QR_CODE = "RIDESYNC-BUS-1"


def get_connection():
    return sqlite3.connect(DATABASE_FILE)


def setup_extra_tables():
    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS absence_requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            bus_id INTEGER NOT NULL,
            trip TEXT NOT NULL,
            reason TEXT,
            request_date TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            stop_id INTEGER,
            stop_name TEXT
        )
    """)

    columns = [
        row[1]
        for row in connection.execute(
            "PRAGMA table_info(absence_requests)"
        ).fetchall()
    ]

    if "stop_id" not in columns:
        connection.execute(
            "ALTER TABLE absence_requests ADD COLUMN stop_id INTEGER"
        )

    if "stop_name" not in columns:
        connection.execute(
            "ALTER TABLE absence_requests ADD COLUMN stop_name TEXT"
        )

    indexes = connection.execute(
        "PRAGMA index_list(absence_requests)"
    ).fetchall()

    unique_found = False

    for index in indexes:
        if index[2] == 1:
            index_columns = [
                row[2]
                for row in connection.execute(
                    f"PRAGMA index_info('{index[1]}')"
                ).fetchall()
            ]

            if set(index_columns) == {
                "student_id",
                "bus_id",
                "trip",
                "request_date",
            }:
                unique_found = True
                break

    if unique_found:
        connection.execute("""
            CREATE TABLE absence_requests_new (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL,
                bus_id INTEGER NOT NULL,
                trip TEXT NOT NULL,
                reason TEXT,
                request_date TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                stop_id INTEGER,
                stop_name TEXT
            )
        """)

        connection.execute("""
            INSERT INTO absence_requests_new
            (id, student_id, bus_id, trip, reason, request_date,
             created_at, stop_id, stop_name)
            SELECT id, student_id, bus_id, trip, reason, request_date,
                   created_at, stop_id, stop_name
            FROM absence_requests
        """)

        connection.execute("DROP TABLE absence_requests")

        connection.execute("""
            ALTER TABLE absence_requests_new
            RENAME TO absence_requests
        """)

    connection.commit()
    connection.close()


setup_extra_tables()


def save_location(bus_id, lat, lng, next_stop_id):
    connection = get_connection()

    connection.execute(
        """
        INSERT OR REPLACE INTO bus_locations
        (bus_id, lat, lng, next_stop_id)
        VALUES (?, ?, ?, ?)
        """,
        (bus_id, lat, lng, next_stop_id),
    )

    connection.commit()
    connection.close()


def find_stop(stop_id):
    for stop in STOPS:
        if stop["id"] == stop_id:
            return stop

    return None


@app.get("/api/stops")
def get_stops():
    return jsonify(STOPS)


@app.post("/api/driver/start")
def start_driver_journey():
    data = request.get_json(silent=True) or {}
    trip = data.get("trip")

    if trip not in ("morning", "evening"):
        return jsonify({"error": "Invalid journey type"}), 400

    simulator.start_trip(trip)

    return jsonify({
        "message": "Journey started",
        "trip": trip,
        "running": True,
    })


@app.post("/api/driver/end")
def end_driver_journey():
    simulator.end_trip()

    return jsonify({
        "message": "Journey ended",
        "trip": simulator.current_trip,
        "running": False,
    })


@app.get("/api/journey")
def get_journey():
    return jsonify(simulator.get_current_position())


@app.get("/api/location/1")
def get_bus_location():
    position = simulator.advance()

    save_location(
        1,
        position["lat"],
        position["lng"],
        position["next_stop_id"],
    )

    return jsonify({
        "bus_id": 1,
        **position,
    })


@app.post("/api/location")
def save_bus_location():
    new_location = request.get_json(silent=True) or {}

    try:
        save_location(
            new_location["bus_id"],
            new_location["lat"],
            new_location["lng"],
            simulator.get_current_position()["next_stop_id"],
        )

    except (KeyError, TypeError, ValueError):
        return jsonify({"error": "Invalid location data"}), 400

    return jsonify({"message": "saved"})


@app.get("/api/eta/1/<int:stop_id>")
def get_eta(stop_id):
    stop = find_stop(stop_id)

    if stop is None:
        return jsonify({"error": "Stop not found"}), 404

    position = simulator.get_current_position()

    minutes = logic.eta_minutes(
        position["lat"],
        position["lng"],
        stop["lat"],
        stop["lng"],
    )

    return jsonify({
        "stop_id": stop_id,
        "minutes": minutes,
        "trip": position["trip"],
        "running": position["running"],
    })


@app.get("/api/alert/1/<int:stop_id>")
def get_alert(stop_id):
    stop = find_stop(stop_id)

    if stop is None:
        return jsonify({"error": "Stop not found"}), 404

    position = simulator.get_current_position()

    near = logic.is_near(
        position["lat"],
        position["lng"],
        stop["lat"],
        stop["lng"],
    )

    distance = logic.distance_m(
        position["lat"],
        position["lng"],
        stop["lat"],
        stop["lng"],
    )

    return jsonify({
        "stop_id": stop_id,
        "near": near and position["running"],
        "distance_m": round(distance),
        "trip": position["trip"],
        "running": position["running"],
    })


@app.post("/api/students")
def create_student():
    data = request.get_json(silent=True) or {}

    student_id = data.get("id")
    name = data.get("name")

    if not student_id or not isinstance(name, str) or not name.strip():
        return jsonify({"error": "Student ID and name required"}), 400

    qr_code = str(uuid.uuid4())
    connection = get_connection()

    try:
        connection.execute(
            "INSERT INTO students (id, name, qr_code) VALUES (?, ?, ?)",
            (student_id, name.strip(), qr_code),
        )

        connection.commit()

    except sqlite3.IntegrityError:
        return jsonify({"error": "Student already exists"}), 409

    finally:
        connection.close()

    return jsonify({
        "id": student_id,
        "name": name.strip(),
        "qr_code": qr_code,
    }), 201


@app.post("/api/verify-pass")
def verify_pass():
    data = request.get_json(silent=True) or {}
    connection = get_connection()

    student = connection.execute(
        "SELECT id, name FROM students WHERE qr_code = ?",
        (data.get("qr_code"),),
    ).fetchone()

    connection.close()

    if student is None:
        return jsonify({"valid": False}), 404

    return jsonify({
        "valid": True,
        "student_id": student[0],
        "name": student[1],
    })


@app.post("/api/attendance")
def record_attendance():
    data = request.get_json(silent=True) or {}

    if data.get("bus_id") != 1:
        return jsonify({"error": "Bus not found"}), 404

    if data.get("bus_qr") != BUS_QR_CODE:
        return jsonify({"error": "Invalid bus QR code"}), 400

    trip = data.get("trip")

    if trip not in ("morning", "evening"):
        return jsonify({"error": "Invalid journey type"}), 400

    student_id = data.get("student_id")

    if student_id is None:
        return jsonify({"error": "Student ID required"}), 400

    connection = get_connection()

    try:
        connection.execute("BEGIN IMMEDIATE")

        student = connection.execute(
            "SELECT id, name FROM students WHERE id = ?",
            (student_id,),
        ).fetchone()

        if student is None:
            return jsonify({"error": "Student not found"}), 404

        existing = connection.execute(
            """
            SELECT id FROM attendance
            WHERE student_id = ? AND bus_id = ? AND trip = ?
            AND date(boarded_at, '+330 minutes') =
                date('now', '+330 minutes')
            """,
            (student_id, 1, trip),
        ).fetchone()

        if existing:
            return jsonify({
                "error": "Attendance already recorded for this journey"
            }), 409

        connection.execute(
            """
            INSERT INTO attendance (student_id, bus_id, trip)
            VALUES (?, ?, ?)
            """,
            (student_id, 1, trip),
        )

        connection.commit()

        return jsonify({
            "message": "Attendance recorded",
            "student": student[1],
            "trip": trip,
            "status": "Present",
        }), 201

    finally:
        connection.close()


@app.post("/api/absence")
def submit_absence():
    data = request.get_json(silent=True) or {}

    student_id = data.get("student_id")
    scope = data.get("scope")
    reason = data.get("reason", "")
    stop_id = data.get("stop_id")

    if student_id is None:
        return jsonify({"error": "Student ID required"}), 400

    if scope not in ("morning", "evening", "both", "full_day"):
        return jsonify({"error": "Invalid absence selection"}), 400

    if stop_id is None:
        return jsonify({"error": "Please select your bus stop"}), 400

    try:
        stop_id = int(stop_id)
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid bus stop"}), 400

    stop = find_stop(stop_id)

    if stop is None:
        return jsonify({"error": "Selected bus stop not found"}), 400

    connection = get_connection()

    try:
        student = connection.execute(
            "SELECT id, name FROM students WHERE id = ?",
            (student_id,),
        ).fetchone()

        if student is None:
            return jsonify({"error": "Student not found"}), 404

        trips = (
            ["morning", "evening"]
            if scope in ("both", "full_day")
            else [scope]
        )

        today = connection.execute(
            "SELECT date('now', '+330 minutes')"
        ).fetchone()[0]

        for trip in trips:
            connection.execute(
                """
                INSERT INTO absence_requests
                (student_id, bus_id, trip, reason, request_date,
                 stop_id, stop_name)
                VALUES (?, 1, ?, ?, ?, ?, ?)
                """,
                (
                    student_id,
                    trip,
                    reason,
                    today,
                    stop_id,
                    stop["name"],
                ),
            )

        connection.commit()

        return jsonify({
            "message": "Absence Submitted",
            "student": student[1],
            "stop_id": stop_id,
            "stop_name": stop["name"],
            "trips": trips,
        }), 201

    finally:
        connection.close()


@app.get("/api/admin/attendance")
def get_all_attendance():
    connection = get_connection()

    rows = connection.execute(
        """
        SELECT a.id, s.id, s.name, a.bus_id, a.trip, a.boarded_at
        FROM attendance a
        JOIN students s ON s.id = a.student_id
        ORDER BY a.boarded_at DESC
        """
    ).fetchall()

    connection.close()

    return jsonify([
        {
            "id": row[0],
            "student_id": row[1],
            "name": row[2],
            "bus_id": row[3],
            "trip": row[4],
            "status": "Present",
            "time": row[5],
        }
        for row in rows
    ])


@app.get("/api/admin/absences")
def get_all_absences():
    connection = get_connection()

    rows = connection.execute(
        """
        SELECT a.id, s.id, s.name, a.trip, a.reason,
               a.request_date, a.created_at, a.stop_id, a.stop_name
        FROM absence_requests a
        JOIN students s ON s.id = a.student_id
        ORDER BY a.id DESC
        """
    ).fetchall()

    connection.close()

    return jsonify([
        {
            "id": row[0],
            "student_id": row[1],
            "name": row[2],
            "trip": row[3],
            "reason": row[4],
            "date": row[5],
            "created_at": row[6],
            "stop_id": row[7],
            "stop_name": row[8],
            "status": "Absence Submitted",
        }
        for row in rows
    ])


@app.get("/api/student/absences/<int:student_id>")
def get_student_absences(student_id):
    connection = get_connection()

    today = connection.execute(
        "SELECT date('now', '+330 minutes')"
    ).fetchone()[0]

    rows = connection.execute(
        """
        SELECT trip, stop_id, stop_name
        FROM absence_requests
        WHERE student_id = ? AND request_date = ?
        """,
        (student_id, today),
    ).fetchall()

    connection.close()

    return jsonify([
        {
            "trip": row[0],
            "stop_id": row[1],
            "stop_name": row[2],
        }
        for row in rows
    ])


@app.get("/api/students/<int:student_id>/pass")
def get_student_pass(student_id):
    connection = get_connection()

    try:
        student = connection.execute(
            "SELECT id, name, qr_code FROM students WHERE id = ?",
            (student_id,),
        ).fetchone()

    finally:
        connection.close()

    if student is None:
        return jsonify({"error": "Student not found"}), 404

    return jsonify({
        "id": student[0],
        "name": student[1],
        "qr_code": student[2],
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
