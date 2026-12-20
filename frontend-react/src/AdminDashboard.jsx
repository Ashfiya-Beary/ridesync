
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

const adminTranslations = {
  en: {
    subtitle: 'COLLEGE TRANSPORT MANAGEMENT',
    title: 'Admin Dashboard',
    description: 'Monitor bus journeys and student attendance.',
    live: 'Live Monitoring',
    loading: 'Loading dashboard...',
    error: 'Server not reachable',
    busNumber: 'Bus Number',
    totalStops: 'Total Bus Stops',
    attendanceRecords: 'Attendance Records',
    absenceRequests: 'Absence Requests',
    currentInfo: 'CURRENT BUS INFORMATION',
    busStatus: 'Bus 1 Status',
    tracking: 'Tracking Active',
    latitude: 'Latitude',
    longitude: 'Longitude',
    nextStop: 'Next Stop',
    routeOverview: 'ROUTE OVERVIEW',
    liveMap: 'Live Bus Tracking Map',
    busRoute: 'Bus Route',
    routeInfo: 'ROUTE INFORMATION',
    stopDetails: 'Bus Stop Details',
    stopName: 'Stop Name',
    eta: 'ETA (Minutes)',
    distance: 'Distance (Metres)',
    status: 'Status',
    near: 'NEAR',
    onWay: 'On the way',
    studentInfo: 'STUDENT INFORMATION',
    attendanceTitle: 'Student Attendance Records',
    records: 'Records',
    noAttendance: 'No attendance records available.',
    studentId: 'Student ID',
    studentName: 'Student Name',
    journey: 'Journey',
    attendance: 'Attendance',
    date: 'Date',
    present: 'Present',
    studentUpdates: 'STUDENT UPDATES',
    absenceTitle: 'Student Absence Notifications',
    requests: 'Requests',
    noAbsences: 'No absence requests available.',
    busStop: 'Bus Stop',
    reason: 'Reason',
    notAvailable: 'Not available',
    notProvided: 'Not provided',
    absenceSubmitted: 'Absence Submitted',
    loadingStop: 'Loading...',
    student: 'Student'
  },

  kn: {
    subtitle: 'ಕಾಲೇಜು ಸಾರಿಗೆ ನಿರ್ವಹಣೆ',
    title: 'ನಿರ್ವಾಹಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    description: 'ಬಸ್ ಪ್ರಯಾಣ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿಗಳ ಹಾಜರಾತಿಯನ್ನು ಗಮನಿಸಿ.',
    live: 'ನೇರ ಮೇಲ್ವಿಚಾರಣೆ',
    loading: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    error: 'ಸರ್ವರ್ ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ',
    busNumber: 'ಬಸ್ ಸಂಖ್ಯೆ',
    totalStops: 'ಒಟ್ಟು ಬಸ್ ನಿಲ್ದಾಣಗಳು',
    attendanceRecords: 'ಹಾಜರಾತಿ ದಾಖಲೆಗಳು',
    absenceRequests: 'ಗೈರುಹಾಜರಿ ವಿನಂತಿಗಳು',
    currentInfo: 'ಪ್ರಸ್ತುತ ಬಸ್ ಮಾಹಿತಿ',
    busStatus: 'ಬಸ್ 1 ಸ್ಥಿತಿ',
    tracking: 'ಟ್ರ್ಯಾಕಿಂಗ್ ಸಕ್ರಿಯವಾಗಿದೆ',
    latitude: 'ಅಕ್ಷಾಂಶ',
    longitude: 'ರೇಖಾಂಶ',
    nextStop: 'ಮುಂದಿನ ನಿಲ್ದಾಣ',
    routeOverview: 'ಮಾರ್ಗದ ವಿವರ',
    liveMap: 'ನೇರ ಬಸ್ ಟ್ರ್ಯಾಕಿಂಗ್ ನಕ್ಷೆ',
    busRoute: 'ಬಸ್ ಮಾರ್ಗ',
    routeInfo: 'ಮಾರ್ಗದ ಮಾಹಿತಿ',
    stopDetails: 'ಬಸ್ ನಿಲ್ದಾಣಗಳ ವಿವರ',
    stopName: 'ನಿಲ್ದಾಣದ ಹೆಸರು',
    eta: 'ತಲುಪುವ ಸಮಯ (ನಿಮಿಷ)',
    distance: 'ದೂರ (ಮೀಟರ್)',
    status: 'ಸ್ಥಿತಿ',
    near: 'ಹತ್ತಿರದಲ್ಲಿದೆ',
    onWay: 'ಮಾರ್ಗದಲ್ಲಿದೆ',
    studentInfo: 'ವಿದ್ಯಾರ್ಥಿ ಮಾಹಿತಿ',
    attendanceTitle: 'ವಿದ್ಯಾರ್ಥಿಗಳ ಹಾಜರಾತಿ ದಾಖಲೆಗಳು',
    records: 'ದಾಖಲೆಗಳು',
    noAttendance: 'ಹಾಜರಾತಿ ದಾಖಲೆಗಳು ಲಭ್ಯವಿಲ್ಲ.',
    studentId: 'ವಿದ್ಯಾರ್ಥಿ ID',
    studentName: 'ವಿದ್ಯಾರ್ಥಿಯ ಹೆಸರು',
    journey: 'ಪ್ರಯಾಣ',
    attendance: 'ಹಾಜರಾತಿ',
    date: 'ದಿನಾಂಕ',
    present: 'ಹಾಜರಿದ್ದಾರೆ',
    studentUpdates: 'ವಿದ್ಯಾರ್ಥಿ ಮಾಹಿತಿ',
    absenceTitle: 'ವಿದ್ಯಾರ್ಥಿಗಳ ಗೈರುಹಾಜರಿ ಸೂಚನೆಗಳು',
    requests: 'ವಿನಂತಿಗಳು',
    noAbsences: 'ಗೈರುಹಾಜರಿ ವಿನಂತಿಗಳು ಲಭ್ಯವಿಲ್ಲ.',
    busStop: 'ಬಸ್ ನಿಲ್ದಾಣ',
    reason: 'ಕಾರಣ',
    notAvailable: 'ಲಭ್ಯವಿಲ್ಲ',
    notProvided: 'ನೀಡಲಾಗಿಲ್ಲ',
    absenceSubmitted: 'ಗೈರುಹಾಜರಿ ಸಲ್ಲಿಸಲಾಗಿದೆ',
    loadingStop: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    student: 'ವಿದ್ಯಾರ್ಥಿ'
  },

  ml: {
    subtitle: 'കോളേജ് ഗതാഗത നിയന്ത്രണം',
    title: 'അഡ്മിൻ ഡാഷ്ബോർഡ്',
    description: 'ബസ് യാത്രകളും വിദ്യാർത്ഥികളുടെ ഹാജറും നിരീക്ഷിക്കുക.',
    live: 'തത്സമയ നിരീക്ഷണം',
    loading: 'ഡാഷ്ബോർഡ് ലോഡ് ചെയ്യുന്നു...',
    error: 'സെർവറുമായി ബന്ധപ്പെടാൻ കഴിയുന്നില്ല',
    busNumber: 'ബസ് നമ്പർ',
    totalStops: 'ആകെ ബസ് സ്റ്റോപ്പുകൾ',
    attendanceRecords: 'ഹാജർ രേഖകൾ',
    absenceRequests: 'അവധി അറിയിപ്പുകൾ',
    currentInfo: 'നിലവിലെ ബസ് വിവരങ്ങൾ',
    busStatus: 'ബസ് 1 നില',
    tracking: 'ട്രാക്കിംഗ് സജീവമാണ്',
    latitude: 'അക്ഷാംശം',
    longitude: 'രേഖാംശം',
    nextStop: 'അടുത്ത സ്റ്റോപ്പ്',
    routeOverview: 'റൂട്ട് വിവരങ്ങൾ',
    liveMap: 'തത്സമയ ബസ് ട്രാക്കിംഗ് മാപ്പ്',
    busRoute: 'ബസ് റൂട്ട്',
    routeInfo: 'റൂട്ട് വിവരങ്ങൾ',
    stopDetails: 'ബസ് സ്റ്റോപ്പ് വിവരങ്ങൾ',
    stopName: 'സ്റ്റോപ്പിന്റെ പേര്',
    eta: 'എത്തുന്ന സമയം (മിനിറ്റ്)',
    distance: 'ദൂരം (മീറ്റർ)',
    status: 'നില',
    near: 'അടുത്തെത്തി',
    onWay: 'വഴിയിലാണ്',
    studentInfo: 'വിദ്യാർത്ഥി വിവരങ്ങൾ',
    attendanceTitle: 'വിദ്യാർത്ഥികളുടെ ഹാജർ രേഖകൾ',
    records: 'രേഖകൾ',
    noAttendance: 'ഹാജർ രേഖകൾ ലഭ്യമല്ല.',
    studentId: 'വിദ്യാർത്ഥി ID',
    studentName: 'വിദ്യാർത്ഥിയുടെ പേര്',
    journey: 'യാത്ര',
    attendance: 'ഹാജർ',
    date: 'തീയതി',
    present: 'ഹാജരുണ്ട്',
    studentUpdates: 'വിദ്യാർത്ഥി വിവരങ്ങൾ',
    absenceTitle: 'വിദ്യാർത്ഥികളുടെ അവധി അറിയിപ്പുകൾ',
    requests: 'അറിയിപ്പുകൾ',
    noAbsences: 'അവധി അറിയിപ്പുകൾ ലഭ്യമല്ല.',
    busStop: 'ബസ് സ്റ്റോപ്പ്',
    reason: 'കാരണം',
    notAvailable: 'ലഭ്യമല്ല',
    notProvided: 'നൽകിയിട്ടില്ല',
    absenceSubmitted: 'അവധി അറിയിപ്പ് നൽകി',
    loadingStop: 'ലോഡ് ചെയ്യുന്നു...',
    student: 'വിദ്യാർത്ഥി'
  },

  hi: {
    subtitle: 'कॉलेज परिवहन प्रबंधन',
    title: 'एडमिन डैशबोर्ड',
    description: 'बस यात्राओं और छात्रों की उपस्थिति पर नज़र रखें।',
    live: 'लाइव निगरानी',
    loading: 'डैशबोर्ड लोड हो रहा है...',
    error: 'सर्वर से संपर्क नहीं हो पा रहा है',
    busNumber: 'बस नंबर',
    totalStops: 'कुल बस स्टॉप',
    attendanceRecords: 'उपस्थिति रिकॉर्ड',
    absenceRequests: 'अनुपस्थिति अनुरोध',
    currentInfo: 'वर्तमान बस जानकारी',
    busStatus: 'बस 1 की स्थिति',
    tracking: 'ट्रैकिंग सक्रिय है',
    latitude: 'अक्षांश',
    longitude: 'देशांतर',
    nextStop: 'अगला स्टॉप',
    routeOverview: 'रूट का विवरण',
    liveMap: 'लाइव बस ट्रैकिंग मैप',
    busRoute: 'बस रूट',
    routeInfo: 'रूट की जानकारी',
    stopDetails: 'बस स्टॉप का विवरण',
    stopName: 'स्टॉप का नाम',
    eta: 'पहुंचने का समय (मिनट)',
    distance: 'दूरी (मीटर)',
    status: 'स्थिति',
    near: 'पास है',
    onWay: 'रास्ते में है',
    studentInfo: 'छात्र जानकारी',
    attendanceTitle: 'छात्र उपस्थिति रिकॉर्ड',
    records: 'रिकॉर्ड',
    noAttendance: 'उपस्थिति रिकॉर्ड उपलब्ध नहीं हैं।',
    studentId: 'छात्र ID',
    studentName: 'छात्र का नाम',
    journey: 'यात्रा',
    attendance: 'उपस्थिति',
    date: 'तारीख',
    present: 'उपस्थित',
    studentUpdates: 'छात्र अपडेट',
    absenceTitle: 'छात्र अनुपस्थिति सूचनाएं',
    requests: 'अनुरोध',
    noAbsences: 'अनुपस्थिति अनुरोध उपलब्ध नहीं हैं।',
    busStop: 'बस स्टॉप',
    reason: 'कारण',
    notAvailable: 'उपलब्ध नहीं',
    notProvided: 'नहीं दिया गया',
    absenceSubmitted: 'अनुपस्थिति दर्ज की गई',
    loadingStop: 'लोड हो रहा है...',
    student: 'छात्र'
  }
};

export default function AdminDashboard({ language = 'en' }) {
  const t = adminTranslations[language] || adminTranslations.en;

  const [stops, setStops] = useState([]);
  const [location, setLocation] = useState(null);
  const [details, setDetails] = useState([]);
  const [attendance, setAttendance] = useState([]);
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

        const [attendanceResponse, absenceResponse] = await Promise.all([
          fetch(SERVER + '/api/admin/attendance'),
          fetch(SERVER + '/api/admin/absences')
        ]);

        let attendanceData = [];
        let absenceData = [];

        if (attendanceResponse.ok) {
          const data = await attendanceResponse.json();
          attendanceData = Array.isArray(data)
            ? data
            : data.attendance || data.records || [];
        }

        if (absenceResponse.ok) {
          const data = await absenceResponse.json();
          absenceData = Array.isArray(data)
            ? data
            : data.absences || data.records || [];
        }

        if (active) {
          setStops(stopsData);
          setLocation(locationData);
          setDetails(rows);
          setAttendance(attendanceData);
          setAbsences(absenceData);
          setError('');
          setLoading(false);
        }
      } catch {
        if (active) {
          setError(t.error);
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

  const translateJourney = (trip) => {
    if (trip === 'morning') {
      return language === 'kn' ? 'ಬೆಳಗಿನ ಪ್ರಯಾಣ'
        : language === 'ml' ? 'രാവിലെ യാത്ര'
        : language === 'hi' ? 'सुबह की यात्रा'
        : 'Morning';
    }

    if (trip === 'evening') {
      return language === 'kn' ? 'ಸಂಜೆಯ ಪ್ರಯಾಣ'
        : language === 'ml' ? 'വൈകുന്നേര യാത്ര'
        : language === 'hi' ? 'शाम की यात्रा'
        : 'Evening';
    }

    return trip || '-';
  };

  return (
    <div className="container admin-dashboard">

      <div className="admin-heading">
        <div>
          <p className="admin-subtitle">{t.subtitle}</p>
          <h1>{t.title}</h1>
          <p className="muted">{t.description}</p>
        </div>
        <div className="admin-live">
          <span className="live-dot"></span>
          {t.live}
        </div>
      </div>

      {loading && <p className="muted">{t.loading}</p>}
      {error && <p className="error">{error}</p>}

      <div className="admin-summary-grid">
        <div className="admin-summary-card">
          <span className="summary-icon">🚌</span>
          <p>{t.busNumber}</p>
          <h2>Bus 1</h2>
        </div>

        <div className="admin-summary-card">
          <span className="summary-icon">📍</span>
          <p>{t.totalStops}</p>
          <h2>{stops.length}</h2>
        </div>

        <div className="admin-summary-card">
          <span className="summary-icon">✓</span>
          <p>{t.attendanceRecords}</p>
          <h2>{attendance.length}</h2>
        </div>

        <div className="admin-summary-card">
          <span className="summary-icon">📋</span>
          <p>{t.absenceRequests}</p>
          <h2>{absences.length}</h2>
        </div>
      </div>

      <div className="card admin-bus-card">
        <div className="admin-section-heading">
          <div>
            <p className="admin-subtitle">{t.currentInfo}</p>
            <h2>{t.busStatus}</h2>
          </div>
          <span className="badge badge-ok">{t.tracking}</span>
        </div>

        {location && (
          <div className="bus-info-grid">
            <div className="bus-info-item">
              <span>{t.latitude}</span>
              <strong>{location.lat}</strong>
            </div>

            <div className="bus-info-item">
              <span>{t.longitude}</span>
              <strong>{location.lng}</strong>
            </div>

            <div className="bus-info-item next-stop-info">
              <span>{t.nextStop}</span>
              <strong>{nextStop?.name || t.loadingStop}</strong>
            </div>
          </div>
        )}
      </div>

      <div className="card admin-map-card">
        <div className="admin-section-heading">
          <div>
            <p className="admin-subtitle">{t.routeOverview}</p>
            <h2>{t.liveMap}</h2>
          </div>
          <span className="map-label">{t.busRoute}</span>
        </div>

        {stops.length > 0 && (
          <MapContainer
            center={[12.92, 74.90]}
            zoom={11}
            scrollWheelZoom={true}
            style={{
              height: '520px',
              width: '100%',
              borderRadius: '13px'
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
              pathOptions={{ color: '#25845e', weight: 4 }}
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
                  color: '#c0392b',
                  fillColor: '#e74c3c',
                  fillOpacity: 1
                }}
              >
                <Popup>
                  <strong>Bus 1</strong>
                  <br />
                  {t.nextStop}: {nextStop?.name || t.loadingStop}
                </Popup>
              </CircleMarker>
            )}
          </MapContainer>
        )}
      </div>

      <div className="card">
        <div className="admin-section-heading">
          <div>
            <p className="admin-subtitle">{t.routeInfo}</p>
            <h2>{t.stopDetails}</h2>
          </div>
        </div>

        {details.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>{t.stopName}</th>
                  <th>{t.eta}</th>
                  <th>{t.distance}</th>
                  <th>{t.status}</th>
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
                        <span className="badge badge-near">{t.near}</span>
                      ) : (
                        <span className="badge badge-ok">{t.onWay}</span>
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
        <div className="admin-section-heading">
          <div>
            <p className="admin-subtitle">{t.studentInfo}</p>
            <h2>{t.attendanceTitle}</h2>
          </div>
          <span className="admin-count">
            {attendance.length} {t.records}
          </span>
        </div>

        {attendance.length === 0 ? (
          <p className="muted">{t.noAttendance}</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>{t.studentId}</th>
                  <th>{t.studentName}</th>
                  <th>{t.journey}</th>
                  <th>{t.attendance}</th>
                  <th>{t.date}</th>
                </tr>
              </thead>

              <tbody>
                {attendance.map((record, index) => (
                  <tr key={record.id || index}>
                    <td>{record.student_id}</td>
                    <td>{record.student_name || record.name || t.student}</td>
                    <td>{translateJourney(record.trip)}</td>
                    <td>
                      <span className="badge badge-ok">
                        {record.status || t.present}
                      </span>
                    </td>
                    <td>
                      {record.time || record.boarded_at || record.date || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <div className="admin-section-heading">
          <div>
            <p className="admin-subtitle">{t.studentUpdates}</p>
            <h2>{t.absenceTitle}</h2>
          </div>
          <span className="admin-count">
            {absences.length} {t.requests}
          </span>
        </div>

        {absences.length === 0 ? (
          <p className="muted">{t.noAbsences}</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>{t.studentId}</th>
                  <th>{t.studentName}</th>
                  <th>{t.busStop}</th>
                  <th>{t.journey}</th>
                  <th>{t.reason}</th>
                  <th>{t.date}</th>
                  <th>{t.status}</th>
                </tr>
              </thead>

              <tbody>
                {absences.map((record, index) => (
                  <tr key={record.id || index}>
                    <td>{record.student_id}</td>
                    <td>{record.student_name || record.name || t.student}</td>
                    <td>{record.stop_name || t.notAvailable}</td>
                    <td>{translateJourney(record.trip)}</td>
                    <td>{record.reason || t.notProvided}</td>
                    <td>{record.date || record.request_date || '-'}</td>
                    <td>
                      <span className="badge badge-near">
                        {record.status || t.absenceSubmitted}
                      </span>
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
