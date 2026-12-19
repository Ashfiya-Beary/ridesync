import sqlite3
from pathlib import Path

STOPS = [
    {"id": 1, "name": "Yenepoya Hostel", "lat": 12.845575840450962, "lng": 74.85110383985061},
    {"id": 2, "name": "Mangaldevi", "lat": 12.85144907149165, "lng": 74.8436118634856},
    {"id": 3, "name": "State Bank", "lat": 12.863012486579834, "lng": 74.83661811977278},
    {"id": 4, "name": "Lalbagh", "lat": 12.885022227475865, "lng": 74.83830048743852},
    {"id": 5, "name": "Kuntikana", "lat": 13.092376770252935, "lng": 74.99067087357419},
    {"id": 6, "name": "Akhash Bhavana", "lat": 12.913253733446302, "lng": 74.84159534959909},
    {"id": 7, "name": "Kavoor Junction", "lat": 12.92616448105949, "lng": 74.85789513681257},
    {"id": 8, "name": "Mangal Jyothi", "lat": 12.883560954490228, "lng": 74.86482477430823},
    {"id": 9, "name": "Vamanjoor Junction", "lat": 12.916743933249277, "lng": 74.90178582362303},
    {"id": 10, "name": "Gurupura", "lat": 12.939690180563122, "lng": 74.92849567731766},
    {"id": 11, "name": "Polali Dwara", "lat": 12.94499794593949, "lng": 74.93378415040529},
    {"id": 12, "name": "Kaikamba Junction", "lat": 12.960968803247004, "lng": 74.93333276891735},
    {"id": 13, "name": "Suralpady", "lat": 12.970126571024991, "lng": 74.94254497376986},
    {"id": 14, "name": "Yedapadavu", "lat": 12.992743791860766, "lng": 74.96234271541265},
    {"id": 15, "name": "Mijar (Alvas)", "lat": 13.01998933300578, "lng": 74.96852378988852},
    {"id": 16, "name": "Thodar", "lat": 13.031563190991584, "lng": 74.96558487174256},
    {"id": 17, "name": "YIT Campus", "lat": 13.044912947589804, "lng": 74.97782815662202},
]

DATABASE_FILE = Path(__file__).parent / "ridesync.db"


def create_tables():
    connection = sqlite3.connect(DATABASE_FILE)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS stops (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            lat REAL NOT NULL,
            lng REAL NOT NULL
        )
    """)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS bus_locations (
            bus_id INTEGER PRIMARY KEY,
            lat REAL NOT NULL,
            lng REAL NOT NULL,
            next_stop_id INTEGER NOT NULL
        )
    """)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            qr_code TEXT NOT NULL UNIQUE
        )
    """)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            bus_id INTEGER NOT NULL,
            boarded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (student_id) REFERENCES students(id)
        )
    """)

    for stop in STOPS:
        connection.execute("""
            INSERT OR REPLACE INTO stops (id, name, lat, lng)
            VALUES (?, ?, ?, ?)
        """, (stop["id"], stop["name"], stop["lat"], stop["lng"]))

    demo_students = [
        (101, "Haneen", "RIDESYNC-DEMO-101"),
        (102, "Nowsiya", "RIDESYNC-DEMO-102"),
    ]

    connection.executemany("""
        INSERT OR IGNORE INTO students (id, name, qr_code)
        VALUES (?, ?, ?)
    """, demo_students)
    columns = {
        row[1] for row in connection.execute("PRAGMA table_info(attendance)")
    }

    if "trip" not in columns:
        connection.execute("ALTER TABLE attendance ADD COLUMN trip TEXT")
    connection.commit()
    connection.close()


create_tables()