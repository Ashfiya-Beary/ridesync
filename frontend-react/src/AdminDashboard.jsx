import { useEffect, useState } from 'react';

export default function AdminDashboard() {
  const [stops, setStops] = useState([]);
  const [location, setLocation] = useState(null);
  const [details, setDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const stopsResponse = await fetch('http://127.0.0.1:5000/api/stops');
        if (!stopsResponse.ok) throw new Error();

        const stopsData = await stopsResponse.json();

        const locationResponse = await fetch('http://127.0.0.1:5000/api/location/1');
        if (!locationResponse.ok) throw new Error();

        const locationData = await locationResponse.json();

        const rows = await Promise.all(
          stopsData.map(async (stop) => {
            const [etaResponse, alertResponse] = await Promise.all([
              fetch(`http://127.0.0.1:5000/api/eta/1/${stop.id}`),
              fetch(`http://127.0.0.1:5000/api/alert/1/${stop.id}`)
            ]);

            if (!etaResponse.ok || !alertResponse.ok) throw new Error();

            const eta = await etaResponse.json();
            const alert = await alertResponse.json();

            return { ...stop, eta, alert };
          })
        );

        if (active) {
          setStops(stopsData);
          setLocation(locationData);
          setDetails(rows);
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
                        <span className="badge badge-near">NEAR</span>
                      ) : (
                        <span className="badge badge-ok">On the way</span>
                      )}
                    </td>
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
