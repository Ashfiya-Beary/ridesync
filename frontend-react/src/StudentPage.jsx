
import { useEffect, useState, useRef } from 'react'
import { Html5QrcodeScanner } from 'html5-qrcode'
import {
  MapContainer,
  TileLayer,
  Polyline,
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
import { translations } from './translations.js'
import './student.css'

delete L.Icon.Default.prototype._getIconUrl

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

function FitStops({ stops }) {
  const map = useMap()

  useEffect(() => {
    if (stops.length > 0) {
      map.fitBounds(stops.map((s) => [s.lat, s.lng]))
    }
  }, [stops, map])

  return null
}

export default function StudentPage({ student, language = 'en' }) {
  const t = translations[language] || translations.en

  const [stops, setStops] = useState([])
  const [bus, setBus] = useState(null)
  const [activeJourney, setActiveJourney] = useState({
    trip: 'morning',
    running: false,
  })

  const [selectedId, setSelectedId] = useState('')
  const [eta, setEta] = useState(null)
  const [alertInfo, setAlertInfo] = useState(null)
  const [error, setError] = useState('')

  const lastSpokenAlert = useRef('')
  const [todayAbsences, setTodayAbsences] = useState([])
  const [trip, setTrip] = useState('morning')

  const [scanning, setScanning] = useState(false)
  const [attendanceMessage, setAttendanceMessage] = useState('')
  const [attendanceError, setAttendanceError] = useState('')

  const [absenceScope, setAbsenceScope] = useState('morning')
  const [absenceReason, setAbsenceReason] = useState('')
  const [absenceMessage, setAbsenceMessage] = useState('')
  const [absenceError, setAbsenceError] = useState('')
  const [absenceLoading, setAbsenceLoading] = useState(false)

  const routes = {
    en: {
      morning: 'Yenepoya Hostel to YIT Campus',
      evening: 'YIT Campus to Yenepoya Hostel',
    },
    kn: {
      morning: 'ಯೆನೆಪೋಯ ಹಾಸ್ಟೆಲ್‌ನಿಂದ YIT ಕ್ಯಾಂಪಸ್‌ಗೆ',
      evening: 'YIT ಕ್ಯಾಂಪಸ್‌ನಿಂದ ಯೆನೆಪೋಯ ಹಾಸ್ಟೆಲ್‌ಗೆ',
    },
    ml: {
      morning: 'യെനെപ്പോയ ഹോസ്റ്റലിൽ നിന്ന് YIT ക്യാമ്പസിലേക്ക്',
      evening: 'YIT ക്യാമ്പസിൽ നിന്ന് യെനെപ്പോയ ഹോസ്റ്റലിലേക്ക്',
    },
    hi: {
      morning: 'येनेपोया हॉस्टल से YIT कैंपस',
      evening: 'YIT कैंपस से येनेपोया हॉस्टल',
    },
  }

  const routeText = routes[language] || routes.en

  const voiceMessages = {
    en: {
      morning: 'BUS IS NEAR! Your bus is approaching. Please get ready to board.',
      evening: 'YOUR STOP IS NEAR! Your stop is approaching. Please get ready to get down.',
    },
    kn: {
      morning: 'ಬಸ್ ಹತ್ತಿರದಲ್ಲಿದೆ! ಬಸ್ ಬರುತ್ತಿದೆ. ಹತ್ತಲು ಸಿದ್ಧರಾಗಿ.',
      evening: 'ನಿಮ್ಮ ನಿಲ್ದಾಣ ಹತ್ತಿರದಲ್ಲಿದೆ! ಇಳಿಯಲು ಸಿದ್ಧರಾಗಿ.',
    },
    ml: {
      morning: 'ബസ് അടുത്തെത്തി! കയറാൻ തയ്യാറാകുക.',
      evening: 'നിങ്ങളുടെ സ്റ്റോപ്പ് അടുത്തെത്തി! ഇറങ്ങാൻ തയ്യാറാകുക.',
    },
    hi: {
      morning: 'बस पास है! बस आ रही है। चढ़ने के लिए तैयार रहें।',
      evening: 'आपका स्टॉप पास है! उतरने के लिए तैयार रहें।',
    },
  }

  const voiceText = voiceMessages[language] || voiceMessages.en

  useEffect(() => {
    fetch(SERVER + '/api/stops')
      .then((r) => r.json())
      .then(setStops)
      .catch(() => setError(t.serverError))
  }, [])

  useEffect(() => {
    let active = true

    async function updateJourney() {
      try {
        const response = await fetch(SERVER + '/api/journey')

        if (!response.ok) {
          throw new Error('Could not get journey')
        }

        const data = await response.json()

        if (active) {
          setActiveJourney({
            trip: data.trip,
            running: data.running,
          })
        }
      } catch {
        if (active) setError(t.serverError)
      }
    }

    updateJourney()
    const timer = setInterval(updateJourney, 1000)

    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    let active = true

    function updateBus() {
      fetch(SERVER + '/api/location/1')
        .then((r) => {
          if (!r.ok) throw new Error('Could not get bus location')
          return r.json()
        })
        .then((data) => {
          if (active) {
            setBus(data)
            setError('')
          }
        })
        .catch(() => {
          if (active) setError(t.serverError)
        })
    }

    updateBus()
    const timer = setInterval(updateBus, 1000)

    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  const activeTrip = bus?.trip || activeJourney.trip
  const journeyRunning = bus?.running ?? activeJourney.running

  useEffect(() => {
    let active = true

    async function loadTodayAbsences() {
      try {
        const response = await fetch(
          SERVER + '/api/student/absences/' + student.studentId
        )

        if (!response.ok) return

        const records = await response.json()

        if (active) setTodayAbsences(records)
      } catch {
        // Keep the page working if the absence check is unavailable.
      }
    }

    loadTodayAbsences()
    const timer = setInterval(loadTodayAbsences, 3000)

    return () => {
      active = false
      clearInterval(timer)
    }
  }, [student.studentId])

  const absenceSubmittedForActiveTrip = todayAbsences.some(
    (record) => record.trip === activeTrip
  )

  useEffect(() => {
    if (selectedId === '' || !journeyRunning) {
      setEta(null)
      setAlertInfo(null)
      return
    }

    let active = true

    Promise.all([
      fetch(SERVER + '/api/eta/1/' + selectedId).then((r) => r.json()),
      fetch(SERVER + '/api/alert/1/' + selectedId).then((r) => r.json()),
    ])
      .then(([etaData, alertData]) => {
        if (active) {
          setEta(etaData)
          setAlertInfo(alertData)
        }
      })
      .catch(() => {
        if (active) setError(t.serverError)
      })

    return () => {
      active = false
    }
  }, [bus, selectedId, journeyRunning, activeTrip])

  const selectedNumber =
    selectedId === '' ? null : Number(selectedId)

  const etaIsForSelected =
    eta && eta.stop_id === selectedNumber

  const alertIsForSelected =
    alertInfo && alertInfo.stop_id === selectedNumber

  useEffect(() => {
    if (absenceSubmittedForActiveTrip) {
      lastSpokenAlert.current = ''
      return
    }

    if (!journeyRunning || selectedId === '') {
      lastSpokenAlert.current = ''
      return
    }

    if (!alertIsForSelected || !alertInfo || !alertInfo.near) {
      return
    }

    if (!('speechSynthesis' in window)) return

    const alertKey = `${activeTrip}-${selectedId}`

    if (lastSpokenAlert.current === alertKey) return

    const speech = new window.SpeechSynthesisUtterance(
      voiceText[activeTrip]
    )

    speech.volume = 1
    speech.rate = 0.95
    speech.pitch = 1

    lastSpokenAlert.current = alertKey

    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(speech)
  }, [
    alertInfo,
    alertIsForSelected,
    selectedId,
    journeyRunning,
    activeTrip,
    absenceSubmittedForActiveTrip,
    language,
  ])

  useEffect(() => {
    if (!scanning) return

    const scanner = new Html5QrcodeScanner(
      'ridesync-bus-qr-reader',
      { fps: 10, qrbox: { width: 230, height: 230 } },
      false
    )

    scanner.render(
      async (decodedText) => {
        setScanning(false)
        setAttendanceError('')
        setAttendanceMessage(t.checkingQR)

        try {
          await scanner.clear()

          const response = await fetch(SERVER + '/api/attendance', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              bus_id: 1,
              bus_qr: decodedText,
              student_id: student.studentId,
              trip,
            }),
          })

          const data = await response.json()

          if (!response.ok) {
            throw new Error(
              data.error || 'Attendance could not be recorded'
            )
          }

          setAttendanceMessage(
            `${t.attendanceRecorded}: ${data.student} - ${
              trip === 'morning' ? t.morning : t.evening
            } ${t.present}`
          )
        } catch (err) {
          setAttendanceMessage('')
          setAttendanceError(
            err.message || 'Unable to record attendance'
          )
        }
      },
      () => {}
    )

    return () => {
      scanner.clear().catch(() => {})
    }
  }, [scanning, student, trip, language])

  async function submitAbsence() {
    setAbsenceMessage('')
    setAbsenceError('')

    if (selectedId === '') {
      setAbsenceError(t.selectBeforeAbsence)
      return
    }

    const selectedStop = stops.find(
      (stop) => stop.id === Number(selectedId)
    )

    if (!selectedStop) {
      setAbsenceError(t.invalidStop)
      return
    }

    setAbsenceLoading(true)

    try {
      const response = await fetch(SERVER + '/api/absence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: student.studentId,
          scope: absenceScope,
          reason: absenceReason,
          stop_id: selectedStop.id,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not submit absence')
      }

      setAbsenceMessage(
        `${t.absenceSubmitted} ${selectedStop.name}`
      )

      setTodayAbsences((previous) => {
        const updated = [...previous]

        ;(data.trips || []).forEach((submittedTrip) => {
          if (!updated.some((record) => record.trip === submittedTrip)) {
            updated.push({
              trip: submittedTrip,
              stop_id: selectedStop.id,
              stop_name: selectedStop.name,
            })
          }
        })

        return updated
      })

      lastSpokenAlert.current = ''
      setAbsenceReason('')
    } catch (err) {
      setAbsenceError(err.message || t.serverError)
    } finally {
      setAbsenceLoading(false)
    }
  }

  const nextStop = bus
    ? stops.find((s) => s.id === bus.next_stop_id)
    : null

  return (
    <div className="container">
      {error && <div className="error">{error}</div>}
      {!bus && <p>{language === 'kn' ? 'ಬಸ್ ಸ್ಥಳ ಲೋಡ್ ಆಗುತ್ತಿದೆ...' : language === 'ml' ? 'ബസ് ലൊക്കേഷൻ ലോഡ് ചെയ്യുന്നു...' : language === 'hi' ? 'बस की लोकेशन लोड हो रही है...' : 'Loading bus location...'}</p>}

      <div className="student-layout">
        <div className="card map-card">
          <MapContainer
            center={[13.068, 74.995]}
            zoom={15}
            className="map-box"
          >
            <TileLayer
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
              maxZoom={19}
            />

            <FitStops stops={stops} />

            <Polyline
              positions={stops.map((stop) => [stop.lat, stop.lng])}
              pathOptions={{ color: 'blue', weight: 4 }}
            />

            {stops.map((stop) => (
              <Marker
                key={stop.id}
                position={[stop.lat, stop.lng]}
              >
                <Popup>{stop.name}</Popup>
              </Marker>
            ))}

            {stops
              .filter((stop) => stop.id === selectedNumber)
              .map((stop) => (
                <CircleMarker
                  key={stop.id}
                  center={[stop.lat, stop.lng]}
                  radius={18}
                  pathOptions={{
                    color: 'orange',
                    fillOpacity: 0,
                    weight: 4,
                  }}
                >
                  <Tooltip permanent direction="right">
                    {stop.name}
                  </Tooltip>
                </CircleMarker>
              ))}

            {bus && (
              <CircleMarker
                center={[bus.lat, bus.lng]}
                radius={10}
                pathOptions={{
                  color: 'red',
                  fillColor: 'red',
                  fillOpacity: 1,
                }}
              >
                <Tooltip permanent direction="top">
                  Bus 1
                </Tooltip>
                <Popup>
                  <strong>Bus 1</strong>
                  <br />
                  {t.nextStop} {nextStop ? nextStop.name : 'Loading...'}
                </Popup>
              </CircleMarker>
            )}
          </MapContainer>
        </div>

        <div className="card">
          <h2>{t.welcome}, {student.name}</h2>

          <p>
            <strong>{t.studentId}:</strong> {student.studentId}
          </p>

          <hr />

          <h2>{t.journeyStatus}</h2>

          {journeyRunning ? (
            <p>
              <strong>
                {activeTrip === 'morning'
                  ? t.morningRunning
                  : t.eveningRunning}
              </strong>
            </p>
          ) : (
            <p className="muted">{t.noJourney}</p>
          )}

          {journeyRunning && (
            <p className="muted">
              {t.route}: {routeText[activeTrip]}
            </p>
          )}

          <hr />

          <h2>{t.busStops}</h2>

          <label>{t.selectStop}</label>

          <select
            className="input"
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value)
              lastSpokenAlert.current = ''
            }}
          >
            <option value="">{t.chooseStop}</option>

            {stops.map((stop) => (
              <option key={stop.id} value={stop.id}>
                {stop.name}
              </option>
            ))}
          </select>

          {selectedNumber === null && (
            <p>{t.selectStopMessage}</p>
          )}

          {selectedNumber !== null && !journeyRunning && (
            <p className="muted">{t.etaWaiting}</p>
          )}

          {selectedNumber !== null &&
            journeyRunning &&
            etaIsForSelected && (
              <p className="eta">
                {t.busArrive} {eta.minutes} {t.minutes}
              </p>
            )}

          {selectedNumber !== null &&
            journeyRunning &&
            !etaIsForSelected && (
              <p className="muted">{t.etaUnavailable}</p>
            )}

          {selectedNumber !== null &&
            journeyRunning &&
            alertIsForSelected && (
              <p>
                {t.distance} {alertInfo.distance_m} {t.metres}
              </p>
            )}

          {journeyRunning &&
            !absenceSubmittedForActiveTrip &&
            alertIsForSelected &&
            alertInfo.near && (
              <div className="error">
                <strong>
                  {activeTrip === 'morning' ? t.busNear : t.stopNear}
                </strong>

                <p>
                  {activeTrip === 'morning'
                    ? t.getReadyBoard
                    : t.getReadyDown}
                </p>
              </div>
            )}

          {nextStop && journeyRunning && (
            <p className="muted">
              {t.nextStop} {nextStop.name}
            </p>
          )}

          <hr />

          <h2>{t.qrAttendance}</h2>

          <p>{t.scanInstruction}</p>

          <label>{t.selectJourney}</label>

          <select
            className="input"
            value={trip}
            onChange={(e) => {
              setTrip(e.target.value)
              setAttendanceMessage('')
              setAttendanceError('')
            }}
            disabled={scanning}
          >
            <option value="morning">{t.morning}</option>
            <option value="evening">{t.evening}</option>
          </select>

          {attendanceMessage && (
            <p style={{ color: 'green' }}>{attendanceMessage}</p>
          )}

          {attendanceError && (
            <p className="error">{attendanceError}</p>
          )}

          {!scanning ? (
            <button
              className="btn"
              onClick={() => {
                setAttendanceMessage('')
                setAttendanceError('')
                setScanning(true)
              }}
            >
              {t.scanQR}
            </button>
          ) : (
            <button
              className="btn"
              onClick={() => setScanning(false)}
            >
              {t.cancelScan}
            </button>
          )}

          {scanning && (
            <div
              id="ridesync-bus-qr-reader"
              style={{ width: '100%', marginTop: 15 }}
            />
          )}

          <p className="muted">{t.attendanceLogin}</p>

          <hr />

          <h2>{t.absence}</h2>

          <p>{t.absenceInstruction}</p>

          <p>
            <strong>{t.selectedStop}</strong>{' '}
            {stops.find((stop) => stop.id === Number(selectedId))?.name ||
              t.notSelected}
          </p>

          <label>{t.absencePeriod}</label>

          <select
            className="input"
            value={absenceScope}
            onChange={(e) => setAbsenceScope(e.target.value)}
          >
            <option value="morning">{t.morningOnly}</option>
            <option value="evening">{t.eveningOnly}</option>
            <option value="both">{t.bothJourneys}</option>
            <option value="full_day">{t.fullDay}</option>
          </select>

          <label>{t.reason}</label>

          <textarea
            className="input"
            value={absenceReason}
            onChange={(e) => setAbsenceReason(e.target.value)}
            placeholder={t.enterReason}
            rows={3}
          />

          <button
            className="btn"
            onClick={submitAbsence}
            disabled={absenceLoading}
          >
            {absenceLoading ? t.submitting : t.submit}
          </button>

          {absenceMessage && (
            <p style={{ color: 'green' }}>{absenceMessage}</p>
          )}

          {absenceError && (
            <p className="error">{absenceError}</p>
          )}
        </div>
      </div>
    </div>
  )
}
