## Final React Version – RideSync

### Student Page
The website is now built using React. Students can log in and view an interactive map with bus stops and a simulated moving bus.

### Bus Stop Selection and ETA
Students can select their bus stop from a dropdown. The website gets the estimated arrival time (ETA) from the Flask server and displays it.

### BUS IS NEAR Alert
The website checks whether the bus is within 200 metres of the selected stop. If it is, the page displays a "BUS IS NEAR!" alert.

### Admin Dashboard
The admin can log in and view:
- Bus 1 location.
- Latitude and longitude.
- Next bus stop.
- All bus stops in a table.
- ETA and distance for each stop.
- NEAR or On the way status.

The dashboard gets information from the Flask API and updates automatically.

### Technologies Used
- React for the frontend.
- Python and Flask for the backend.
- Leaflet for the interactive map.
- REST API for communication.
- JSON for data exchange.

### Current Limitations
The bus location is simulated, not taken from a real GPS device. The project currently uses five sample bus stops. It supports one bus and one route.