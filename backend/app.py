
import sqlite3

from flask import Flask, jsonify, request
from flask_cors import CORS

import logic
import simulator
from data import DATABASE_FILE, STOPS

app = Flask(__name__)
CORS(app)


def save_location(bus_id, lat, lng, next_stop_id):
    connection = sqlite3.connect(DATABASE_FILE)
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
        "lat": position["lat"],
        "lng": position["lng"],
        "next_stop_id": position["next_stop_id"],
    })


@app.post("/api/location")
def save_bus_location():
    new_location = request.get_json()
    next_stop_id = simulator.get_current_position()["next_stop_id"]

    save_location(
        new_location["bus_id"],
        new_location["lat"],
        new_location["lng"],
        next_stop_id,
    )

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
        "near": near,
        "distance_m": round(distance),
    })

import uuid


@app.post("/api/students")
def create_student():
    data = request.get_json(silent=True) or {}

    student_id = data.get("id")
    name = data.get("name")

    if not student_id or not isinstance(name, str) or not name.strip():
        return jsonify({"error": "Student ID and name required"}), 400

    qr_code = str(uuid.uuid4())

    connection = sqlite3.connect(DATABASE_FILE)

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

    connection = sqlite3.connect(DATABASE_FILE)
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

    trip = data.get("trip")

    if trip not in ("morning", "evening"):
        return jsonify({"error": "Trip must be morning or evening"}), 400

    connection = sqlite3.connect(DATABASE_FILE)

    try:
        connection.execute("BEGIN IMMEDIATE")

        student = connection.execute(
            "SELECT id FROM students WHERE qr_code = ?",
            (data.get("qr_code"),),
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
            (student[0], 1, trip),
        ).fetchone()

        if existing:
            return jsonify({"message": "Attendance already recorded"}), 409

        connection.execute(
            "INSERT INTO attendance (student_id, bus_id, trip) VALUES (?, ?, ?)",
            (student[0], 1, trip),
        )
        connection.commit()

        return jsonify({"message": "Attendance recorded"}), 201

    finally:
        connection.close()


@app.get("/api/students/<int:student_id>/pass")
def get_student_pass(student_id):
    connection = sqlite3.connect(DATABASE_FILE)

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
