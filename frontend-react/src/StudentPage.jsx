import { useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  CircleMarker,
  Tooltip,
  useMap,
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { SERVER } from './api.js'
import './student.css'

// Fix for the default pin pictures when we use Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

// Zooms the map so that all the stops are visible
function FitStops({ stops }) {
  const map = useMap()
  useEffect(() => {
    if (stops.length > 0) {
      map.fitBounds(stops.map((s) => [s.lat, s.lng]))
    }
  }, [stops, map])
  return null
}

export default function StudentPage() {
  const [stops, setStops] = useState([])
  const [bus, setBus] = useState(null)
  const [selectedId, setSelectedId] = useState('')
  const [eta, setEta] = useState(null)
  const [alertInfo, setAlertInfo] = useState(null)
  const [error, setError] = useState('')

  // 1. Ask the server for the stops, one time
  useEffect(() => {
    fetch(SERVER + '/api/stops')
      .then((r) => r.json())
      .then((data) => setStops(data))
      .catch(() => setError('Server not reachable'))
  }, [])

  // 2. Ask the server where the bus is, every second
  useEffect(() => {
    function updateBus() {
      fetch(SERVER + '/api/location/1')
        .then((r) => r.json())
        .then((data) => {
          setBus(data)
          setError('')
        })
        .catch(() => setError('Server not reachable'))
    }
    updateBus()
    const timer = setInterval(updateBus, 1000)
    return () => clearInterval(timer)
  }, [])

  // 3. When the bus moves or the student picks a stop, ask for the ETA and the alert
  useEffect(() => {
    if (selectedId === '') {
      setEta(null)
      setAlertInfo(null)
      return
    }
    Promise.all([
      fetch(SERVER + '/api/eta/1/' + selectedId).then((r) => r.json()),
      fetch(SERVER + '/api/alert/1/' + selectedId).then((r) => r.json()),
    ])
      .then(([etaData, alertData]) => {
        setEta(etaData)
        setAlertInfo(alertData)
      })
      .catch(() => setError('Server not reachable'))
  }, [bus, selectedId])

  const selectedNumber = selectedId === '' ? null : Number(selectedId)
  const etaIsForSelected = eta && eta.stop_id === selectedNumber
  const alertIsForSelected = alertInfo && alertInfo.stop_id === selectedNumber
  const nextStop = bus ? stops.find((s) => s.id === bus.next_stop_id) : null

  return (
    <div className="container">
      {error && <div className="error">{error}</div>}

      <div className="student-layout">
        <div className="card map-card">
          <MapContainer center={[13.068, 74.995]} zoom={15} className="map-box">
            <TileLayer
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
              maxZoom={19}
            />
            <FitStops stops={stops} />

            {stops.map((stop) => (
              <Marker key={stop.id} position={[stop.lat, stop.lng]}>
                <Popup>{stop.name}</Popup>
              </Marker>
            ))}

            {bus && (
              <CircleMarker
                center={[bus.lat, bus.lng]}
                radius={10}
                pathOptions={{ color: 'red', fillColor: 'red', fillOpacity: 1 }}
              >
                <Tooltip permanent direction="top">Bus 1</Tooltip>
              </CircleMarker>
            )}
          </MapContainer>
        </div>

        <div className="card">
          <h2>Bus Stops</h2>
          <label>Select your bus stop:</label>
          <select
            className="input"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
          >
            <option value="">Choose a stop</option>
            {stops.map((stop) => (
              <option key={stop.id} value={stop.id}>
                {stop.name}
              </option>
            ))}
          </select>

          {selectedNumber === null && <p>Please select your stop</p>}

          {selectedNumber !== null && etaIsForSelected && (
            <p className="eta">Bus will arrive in {eta.minutes} minutes</p>
          )}
          {selectedNumber !== null && !etaIsForSelected && (
            <p className="muted">ETA not available yet</p>
          )}

          {alertIsForSelected && alertInfo.near && (
            <div className="error">
              <strong>BUS IS NEAR!</strong>
              <p>Your bus is {alertInfo.distance_m} metres away. Please get ready!</p>
            </div>
          )}

          {nextStop && <p className="muted">Next stop of the bus: {nextStop.name}</p>}
        </div>
      </div>
    </div>
  )
}