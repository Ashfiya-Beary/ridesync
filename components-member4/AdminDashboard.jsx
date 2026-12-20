
import { useEffect, useState } from 'react';
import { SERVER } from './api.js';

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  CircleMarker,
  Polyline,
} from 'react-leaflet';

import 'leaflet/dist/leaflet.css';

export default function AdminDashboard() {
  const [stops, setStops] = useState([]);
  const [location, setLocation] = useState(null);
  const [details, setDetails] = useState([]);
  const [absences, setAbsences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const stopsResponse = await fetch(SERVER + '/api/stops');
        if (!stopsResponse.ok) throw new Error();

        const stopsData = await stopsResponse.json();

        const locationResponse = await fetch(SERVER + '/api/location/1');
        if (!locationResponse.ok) throw new Error();

        const locationData = await locationResponse.json();

        const absenceResponse = await fetch(SERVER + '/api/admin/absences');
        if (!absenceResponse.ok) throw new Error();

        const absenceData = await absenceResponse.json();

        const rows = await Promise.all(
          stopsData.map(async (stop) => {
            const [etaResponse, alertResponse] = await Promise.all([
              fetch(`${SERVER}/api/eta/1/${stop.id}`),
              fetch(`${SERVER}/api/alert/1/${stop.id}`)
            ]);

            if (!etaResponse.ok || !alertResponse.ok) {
              throw new Error();
            }

            const eta = await etaResponse.json();
            const alert = await alertResponse.json();

            return { ...stop, eta, alert };
          })
        );

        if (active) {
          setStops(stopsData);
          setLocation(locationData);
          setDetails(rows);
          setAbsences(absenceData);
          setError('');
          setLoading(false);
        }
      } catch {
        if (active) {
          setError('Server not reachable');
          setLoading(false);
        }
      }
    }

    loadData();
    const timer = setInterval(loadData, 2000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const nextStop = stops.find(
    (stop) => stop.id === location?.next_stop_id
  );

  return (
    <div className="container">

      <div className="card">
        <h2>Bus 1</h2>

        {loading && <p className="muted">Loading...</p>}
        {error && <p className="error">{error}</p>}

        {location && (
          <>
            <p>Latitude: {location.lat}</p>
            <p>Longitude: {location.lng}</p>
            <p>Next Stop: {nextStop?.name || 'Loading...'}</p>
          </>
        )}
      </div>

      <div className="card">
        <h2>Live Bus Tracking Map</h2>

        {stops.length > 0 && (
          <MapContainer
            center={[12.92, 74.90]}
            zoom={11}
            scrollWheelZoom={true}
            style={{
              height: '500px',
              width: '100%',
              borderRadius: '10px'
            }}
          >
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Polyline
              positions={stops.map((stop) => [
                stop.lat,
                stop.lng
              ])}
              pathOptions={{
                color: 'blue',
                weight: 4
              }}
            />

            {stops.map((stop) => (
              <Marker
                key={stop.id}
                position={[stop.lat, stop.lng]}
              >
                <Popup>
                  <strong>{stop.name}</strong>
                </Popup>
              </Marker>
            ))}

            {location && (
              <CircleMarker
                center={[location.lat, location.lng]}
                radius={9}
                pathOptions={{
                  color: 'red',
                  fillColor: 'red',
                  fillOpacity: 1
                }}
              >
                <Popup>
                  <strong>Bus 1</strong>
                  <br />
                  Next Stop: {nextStop?.name || 'Loading...'}
                </Popup>
              </CircleMarker>
            )}
          </MapContainer>
        )}
      </div>

      <div className="card">
        <h2>Bus Stop Details</h2>

        {details.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Stop Name</th>
                  <th>ETA (Minutes)</th>
                  <th>Distance (Metres)</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {details.map((stop) => (
                  <tr key={stop.id}>
                    <td>{stop.name}</td>
                    <td>{stop.eta.minutes}</td>
                    <td>{stop.alert.distance_m}</td>
                    <td>
                      {stop.alert.near ? (
                        <span className="badge badge-near">
                          NEAR
                        </span>
                      ) : (
                        <span className="badge badge-ok">
                          On the way
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Absence Records - TEST</h2>

        {absences.length === 0 ? (
          <p className="muted">No absence records found.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Bus Stop</th>
                  <th>Journey</th>
                  <th>Reason</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {absences.map((record) => (
                  <tr key={record.id}>
                    <td>{record.name}</td>
                    <td>{record.stop_name || 'Not available'}</td>
                    <td>
                      {record.trip === 'morning' ? 'Morning' : 'Evening'}
                    </td>
                    <td>{record.reason || '-'}</td>
                    <td>{record.date || '-'}</td>
                    <td>{record.status || 'Absence Submitted'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
