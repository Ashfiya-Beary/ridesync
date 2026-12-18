# RideSync – College Bus Tracking System

## About the Project

RideSync is our college mini-project. Students often wait at bus stops without knowing where the college bus is or when it will arrive.

RideSync helps students check the simulated bus location, select their bus stop, view the estimated arrival time (ETA), and receive a "BUS IS NEAR!" alert.

The project also provides an Admin Dashboard to monitor the bus and view the status of all stops.

We do not use a real GPS device. The bus location is simulated using a Python program.

## Features

### Student
- Student login.
- Interactive map showing bus stops.
- Simulated moving bus.
- Select a bus stop.
- View estimated arrival time (ETA).
- Receive a "BUS IS NEAR!" alert.

### Admin
- Admin login.
- View Bus 1 location.
- View latitude and longitude.
- View the next stop.
- View all bus stops in a table.
- Check ETA, distance and stop status.
- Dashboard updates automatically.

## Technologies Used

- React – Frontend website.
- Python – Backend programming.
- Flask – Backend server.
- HTML and CSS – Website structure and design.
- Leaflet – Interactive map.
- OpenStreetMap – Map data.
- REST API – Communication between frontend and backend.
- JSON – Data exchange format.
- Git and GitHub – Team collaboration.

## Login Details

**Student**
- Username: student
- Password: student123

**Admin**
- Username: admin
- Password: admin123

## How to Run the Project

### Step 1: Start the Backend

Open Terminal 1 in VS Code.

```powershell
cd C:\Users\ASHFIYA\OneDrive\Documents\ridesync\backend
python app.py
```

Backend address: http://127.0.0.1:5000

If Flask is missing, install the required packages:

```powershell
python -m pip install flask flask-cors
```

### Step 2: Start the React Frontend

Open Terminal 2 in VS Code.

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
cd C:\Users\ASHFIYA\OneDrive\Documents\ridesync\frontend-react
npm install
npm run dev
```

Open the website:

http://localhost:5173

Keep both terminals running while using the website.

## Team Members

- Member 1: Fathima Sheik – Flask server.
- Member 2: Nowsiya – Simulator, ETA and near logic.
- Member 3: Beary Aysha Asfiya Sadiq – Map page, panel and GitHub.
- Member 4: Rhonuk Shifana – Panel and driver page.

## Project Limitations

- The bus location is simulated, not real GPS.
- Only one bus and one route are supported.
- ETA is calculated using straight-line distance and assumed speed.
- ETA does not know if the bus has already passed a stop.
- Login uses fixed accounts and is not secure.
- The stops currently use sample locations, not the real college bus route.

## Future Improvements

- Real-time GPS tracking.
- Secure login system.
- Database integration.
- Driver tracking page.
- QR bus pass.
- Improved ETA calculation.
- Crowd estimation.

## Development Challenges

- Integrating the React frontend with the Flask backend using REST APIs.
- Displaying simulated bus location data on the interactive map.
- Implementing ETA calculation and bus arrival alerts.
- Updating bus location and stop information automatically.
- Integrating individual modules developed by different team members.