
import { useEffect, useState, useRef } from 'react'
import { SERVER } from './api.js'

const STORAGE_KEY = 'ridesync_announced_absence_ids_v3'

const driverTranslations = {
  en: {
    subtitle: 'COLLEGE TRANSPORT MANAGEMENT',
    title: 'Driver Dashboard',
    welcome: 'Welcome to your RideSync Driver Panel.',
    panel: 'Driver Panel',
    voiceTitle: 'Voice Announcements',
    voiceDescription: 'Receive student absence announcements.',
    testVoice: 'Test Voice Again',
    enableVoice: 'Enable / Test Voice',
    voiceStatus: 'Voice Status:',
    enabled: 'Enabled',
    notEnabled: 'Not Enabled',
    journeyTitle: 'Select Journey',
    journeyDescription: 'Choose the bus journey direction.',
    morning: 'Morning Journey',
    evening: 'Evening Journey',
    busInfo: 'Bus Information',
    busDescription: 'Your assigned bus and route.',
    bus: 'Bus:',
    route: 'Route:',
    journeyStatus: 'Journey Status',
    statusDescription: 'Control your bus journey.',
    notStarted: 'Not Started',
    running: 'Running',
    completed: 'Completed',
    wait: 'Please wait...',
    start: '▶ Start Bus Journey',
    end: '■ End Bus Journey',
    completedMessage: 'Journey completed.',
    boardingTitle: 'Student Boarding',
    boardingDescription: 'Students scan the common bus QR code using their student login.',
    voiceUnsupported: 'Voice alerts are not supported.',
    serverError: 'Could not connect to server',
    startError: 'Could not start journey',
    endError: 'Could not end journey',
    started: 'Journey started successfully',
    ended: 'Journey ended successfully',
    voiceEnabledMessage: 'RideSync driver voice alerts are enabled.',
    announcement: 'Attention. {stop} stop. Absent students: {names}.',
    absenceTitle: "Today's Absence Records",
    student: 'Student',
    stop: 'Bus Stop',
    journey: 'Journey',
    noAbsences: 'No absence records for today.',
  },

  kn: {
    subtitle: 'ಕಾಲೇಜು ಸಾರಿಗೆ ನಿರ್ವಹಣೆ',
    title: 'ಚಾಲಕರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    welcome: 'ನಿಮ್ಮ RideSync ಚಾಲಕರ ವಿಭಾಗಕ್ಕೆ ಸ್ವಾಗತ.',
    panel: 'ಚಾಲಕರ ವಿಭಾಗ',
    voiceTitle: 'ಧ್ವನಿ ಪ್ರಕಟಣೆಗಳು',
    voiceDescription: 'ವಿದ್ಯಾರ್ಥಿಗಳ ಗೈರುಹಾಜರಿ ಪ್ರಕಟಣೆಗಳನ್ನು ಪಡೆಯಿರಿ.',
    testVoice: 'ಧ್ವನಿಯನ್ನು ಮತ್ತೆ ಪರೀಕ್ಷಿಸಿ',
    enableVoice: 'ಧ್ವನಿ ಸಕ್ರಿಯಗೊಳಿಸಿ / ಪರೀಕ್ಷಿಸಿ',
    voiceStatus: 'ಧ್ವನಿ ಸ್ಥಿತಿ:',
    enabled: 'ಸಕ್ರಿಯವಾಗಿದೆ',
    notEnabled: 'ಸಕ್ರಿಯವಾಗಿಲ್ಲ',
    journeyTitle: 'ಪ್ರಯಾಣ ಆಯ್ಕೆಮಾಡಿ',
    journeyDescription: 'ಬಸ್ ಪ್ರಯಾಣದ ದಿಕ್ಕನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    morning: 'ಬೆಳಗಿನ ಪ್ರಯಾಣ',
    evening: 'ಸಂಜೆಯ ಪ್ರಯಾಣ',
    busInfo: 'ಬಸ್ ಮಾಹಿತಿ',
    busDescription: 'ನಿಮಗೆ ನಿಯೋಜಿಸಲಾದ ಬಸ್ ಮತ್ತು ಮಾರ್ಗ.',
    bus: 'ಬಸ್:',
    route: 'ಮಾರ್ಗ:',
    journeyStatus: 'ಪ್ರಯಾಣದ ಸ್ಥಿತಿ',
    statusDescription: 'ನಿಮ್ಮ ಬಸ್ ಪ್ರಯಾಣವನ್ನು ನಿಯಂತ್ರಿಸಿ.',
    notStarted: 'ಪ್ರಾರಂಭವಾಗಿಲ್ಲ',
    running: 'ಚಾಲನೆಯಲ್ಲಿದೆ',
    completed: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
    wait: 'ದಯವಿಟ್ಟು ಕಾಯಿರಿ...',
    start: '▶ ಬಸ್ ಪ್ರಯಾಣ ಪ್ರಾರಂಭಿಸಿ',
    end: '■ ಬಸ್ ಪ್ರಯಾಣ ಮುಗಿಸಿ',
    completedMessage: 'ಪ್ರಯಾಣ ಪೂರ್ಣಗೊಂಡಿದೆ.',
    boardingTitle: 'ವಿದ್ಯಾರ್ಥಿಗಳ ಬಸ್ ಹತ್ತುವಿಕೆ',
    boardingDescription: 'ವಿದ್ಯಾರ್ಥಿಗಳು ತಮ್ಮ ಲಾಗಿನ್ ಬಳಸಿ ಸಾಮಾನ್ಯ ಬಸ್ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡುತ್ತಾರೆ.',
    voiceUnsupported: 'ಧ್ವನಿ ಎಚ್ಚರಿಕೆಗಳು ಬೆಂಬಲಿತವಾಗಿಲ್ಲ.',
    serverError: 'ಸರ್ವರ್ ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ',
    startError: 'ಪ್ರಯಾಣ ಪ್ರಾರಂಭಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ',
    endError: 'ಪ್ರಯಾಣ ಮುಗಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ',
    started: 'ಪ್ರಯಾಣ ಯಶಸ್ವಿಯಾಗಿ ಪ್ರಾರಂಭವಾಯಿತು',
    ended: 'ಪ್ರಯಾಣ ಯಶಸ್ವಿಯಾಗಿ ಮುಗಿಯಿತು',
    voiceEnabledMessage: 'RideSync ಚಾಲಕರ ಧ್ವನಿ ಎಚ್ಚರಿಕೆಗಳು ಸಕ್ರಿಯವಾಗಿವೆ.',
    announcement: 'ಗಮನಿಸಿ. {stop} ನಿಲ್ದಾಣ. ಗೈರುಹಾಜರಾದ ವಿದ್ಯಾರ್ಥಿಗಳು: {names}.',
    absenceTitle: 'ಇಂದಿನ ಗೈರುಹಾಜರಿ ದಾಖಲೆಗಳು',
    student: 'ವಿದ್ಯಾರ್ಥಿ',
    stop: 'ಬಸ್ ನಿಲ್ದಾಣ',
    journey: 'ಪ್ರಯಾಣ',
    noAbsences: 'ಇಂದು ಗೈರುಹಾಜರಿ ದಾಖಲೆಗಳಿಲ್ಲ.',
  },

  ml: {
    subtitle: 'കോളേജ് ഗതാഗത നിയന്ത്രണം',
    title: 'ഡ്രൈവർ ഡാഷ്ബോർഡ്',
    welcome: 'RideSync ഡ്രൈവർ പാനലിലേക്ക് സ്വാഗതം.',
    panel: 'ഡ്രൈവർ പാനൽ',
    voiceTitle: 'ശബ്ദ അറിയിപ്പുകൾ',
    voiceDescription: 'വിദ്യാർത്ഥികളുടെ അവധി അറിയിപ്പുകൾ സ്വീകരിക്കുക.',
    testVoice: 'ശബ്ദം വീണ്ടും പരിശോധിക്കുക',
    enableVoice: 'ശബ്ദം പ്രവർത്തനക്ഷമമാക്കുക / പരിശോധിക്കുക',
    voiceStatus: 'ശബ്ദ നില:',
    enabled: 'പ്രവർത്തനക്ഷമമാണ്',
    notEnabled: 'പ്രവർത്തനക്ഷമമല്ല',
    journeyTitle: 'യാത്ര തിരഞ്ഞെടുക്കുക',
    journeyDescription: 'ബസ് യാത്രയുടെ ദിശ തിരഞ്ഞെടുക്കുക.',
    morning: 'രാവിലെ യാത്ര',
    evening: 'വൈകുന്നേര യാത്ര',
    busInfo: 'ബസ് വിവരങ്ങൾ',
    busDescription: 'നിങ്ങൾക്ക് നൽകിയ ബസും റൂട്ടും.',
    bus: 'ബസ്:',
    route: 'റൂട്ട്:',
    journeyStatus: 'യാത്രയുടെ നില',
    statusDescription: 'നിങ്ങളുടെ ബസ് യാത്ര നിയന്ത്രിക്കുക.',
    notStarted: 'ആരംഭിച്ചിട്ടില്ല',
    running: 'യാത്ര തുടരുന്നു',
    completed: 'പൂർത്തിയായി',
    wait: 'ദയവായി കാത്തിരിക്കുക...',
    start: '▶ ബസ് യാത്ര ആരംഭിക്കുക',
    end: '■ ബസ് യാത്ര അവസാനിപ്പിക്കുക',
    completedMessage: 'യാത്ര പൂർത്തിയായി.',
    boardingTitle: 'വിദ്യാർത്ഥികളുടെ ബസ് കയറൽ',
    boardingDescription: 'വിദ്യാർത്ഥികൾ അവരുടെ ലോഗിൻ ഉപയോഗിച്ച് പൊതുവായ ബസ് QR കോഡ് സ്കാൻ ചെയ്യുന്നു.',
    voiceUnsupported: 'ശബ്ദ അറിയിപ്പുകൾ പിന്തുണയ്ക്കുന്നില്ല.',
    serverError: 'സെർവറുമായി ബന്ധപ്പെടാൻ കഴിയുന്നില്ല',
    startError: 'യാത്ര ആരംഭിക്കാൻ കഴിഞ്ഞില്ല',
    endError: 'യാത്ര അവസാനിപ്പിക്കാൻ കഴിഞ്ഞില്ല',
    started: 'യാത്ര വിജയകരമായി ആരംഭിച്ചു',
    ended: 'യാത്ര വിജയകരമായി അവസാനിച്ചു',
    voiceEnabledMessage: 'RideSync ഡ്രൈവർ ശബ്ദ അറിയിപ്പുകൾ പ്രവർത്തനക്ഷമമാണ്.',
    announcement: 'ശ്രദ്ധിക്കുക. {stop} സ്റ്റോപ്പ്. ഹാജരാകാത്ത വിദ്യാർത്ഥികൾ: {names}.',
    absenceTitle: 'ഇന്നത്തെ അവധി രേഖകൾ',
    student: 'വിദ്യാർത്ഥി',
    stop: 'ബസ് സ്റ്റോപ്പ്',
    journey: 'യാത്ര',
    noAbsences: 'ഇന്ന് അവധി രേഖകളില്ല.',
  },

  hi: {
    subtitle: 'कॉलेज परिवहन प्रबंधन',
    title: 'ड्राइवर डैशबोर्ड',
    welcome: 'आपके RideSync ड्राइवर पैनल में आपका स्वागत है।',
    panel: 'ड्राइवर पैनल',
    voiceTitle: 'आवाज़ घोषणाएँ',
    voiceDescription: 'छात्रों की अनुपस्थिति की घोषणाएँ प्राप्त करें।',
    testVoice: 'आवाज़ फिर से जाँचें',
    enableVoice: 'आवाज़ चालू करें / जाँचें',
    voiceStatus: 'आवाज़ की स्थिति:',
    enabled: 'चालू है',
    notEnabled: 'चालू नहीं है',
    journeyTitle: 'यात्रा चुनें',
    journeyDescription: 'बस यात्रा की दिशा चुनें।',
    morning: 'सुबह की यात्रा',
    evening: 'शाम की यात्रा',
    busInfo: 'बस की जानकारी',
    busDescription: 'आपकी निर्धारित बस और रूट।',
    bus: 'बस:',
    route: 'रूट:',
    journeyStatus: 'यात्रा की स्थिति',
    statusDescription: 'अपनी बस यात्रा नियंत्रित करें।',
    notStarted: 'शुरू नहीं हुई',
    running: 'चल रही है',
    completed: 'पूरी हुई',
    wait: 'कृपया प्रतीक्षा करें...',
    start: '▶ बस यात्रा शुरू करें',
    end: '■ बस यात्रा समाप्त करें',
    completedMessage: 'यात्रा पूरी हुई।',
    boardingTitle: 'छात्रों का बस में चढ़ना',
    boardingDescription: 'छात्र अपने लॉगिन से सामान्य बस QR कोड स्कैन करते हैं।',
    voiceUnsupported: 'आवाज़ अलर्ट समर्थित नहीं हैं।',
    serverError: 'सर्वर से संपर्क नहीं हो पा रहा है',
    startError: 'यात्रा शुरू नहीं हो सकी',
    endError: 'यात्रा समाप्त नहीं हो सकी',
    started: 'यात्रा सफलतापूर्वक शुरू हुई',
    ended: 'यात्रा सफलतापूर्वक समाप्त हुई',
    voiceEnabledMessage: 'RideSync ड्राइवर आवाज़ अलर्ट चालू हैं।',
    announcement: 'ध्यान दें। {stop} बस स्टॉप। अनुपस्थित छात्र: {names}।',
    absenceTitle: 'आज की अनुपस्थिति के रिकॉर्ड',
    student: 'छात्र',
    stop: 'बस स्टॉप',
    journey: 'यात्रा',
    noAbsences: 'आज अनुपस्थिति का कोई रिकॉर्ड नहीं है।',
  }
}

const voiceLocales = {
  en: 'en-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  hi: 'hi-IN'
}

function getDistance(lat1, lng1, lat2, lng2) {
  const toRadians = value => value * Math.PI / 180

  const dLat = toRadians(lat2 - lat1)
  const dLng = toRadians(lng2 - lng1)

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLng / 2) ** 2

  return 6371000 * 2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function getToday() {
  const now = new Date()

  return (
    now.getFullYear() + '-' +
    String(now.getMonth() + 1).padStart(2, '0') + '-' +
    String(now.getDate()).padStart(2, '0')
  )
}

function isToday(record) {
  const date = record.date || record.request_date || ''
  return String(date).slice(0, 10) === getToday()
}

export default function DriverPage({ language = 'en' }) {
  const t = driverTranslations[language] || driverTranslations.en

  const [journeyType, setJourneyType] = useState('morning')
  const [journeyStatus, setJourneyStatus] = useState('Not Started')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [voiceEnabled, setVoiceEnabled] = useState(false)
  const [absenceRecords, setAbsenceRecords] = useState([])

  const pendingAbsences = useRef([])
  const announcedIds = useRef(new Set(
    JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  ))
  const checking = useRef(false)
  const journeyRunning = useRef(false)
  const currentTrip = useRef('morning')

  function saveAnnouncedIds() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([...announcedIds.current])
    )
  }

  function enableVoice() {
    if (!('speechSynthesis' in window)) {
      setError(t.voiceUnsupported)
      return
    }

    setVoiceEnabled(true)
    setError('')

    const speech = new SpeechSynthesisUtterance(
      t.voiceEnabledMessage
    )

    speech.lang = voiceLocales[language] || 'en-IN'
    speech.rate = 0.9

    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(speech)
  }

  useEffect(() => {
    let active = true

    async function loadJourney() {
      try {
        const response = await fetch(SERVER + '/api/journey')
        const data = await response.json()

        if (!active) return

        setJourneyType(data.trip)
        currentTrip.current = data.trip
        journeyRunning.current = data.running

        setJourneyStatus(
          data.running ? 'Running' : 'Not Started'
        )
      } catch {
        if (active) setError(t.serverError)
      }
    }

    loadJourney()

    return () => {
      active = false
    }
  }, [language])

  useEffect(() => {
    let active = true

    async function checkAbsences() {
      if (checking.current) return

      checking.current = true

      try {
        const [absenceResponse, journeyResponse, stopsResponse] =
          await Promise.all([
            fetch(SERVER + '/api/admin/absences'),
            fetch(SERVER + '/api/journey'),
            fetch(SERVER + '/api/stops'),
          ])

        if (
          !absenceResponse.ok ||
          !journeyResponse.ok ||
          !stopsResponse.ok
        ) return

        const records = await absenceResponse.json()
        const bus = await journeyResponse.json()
        const stops = await stopsResponse.json()

        if (!active) return

        // Show all of today's absence records.
        const todayRecords = records.filter(isToday)
        setAbsenceRecords(todayRecords)

        // Add today's new records to the announcement queue.
        todayRecords.forEach(record => {
          const id = String(record.id)

          if (
            record.stop_id &&
            record.stop_name &&
            record.name &&
            !announcedIds.current.has(id) &&
            !pendingAbsences.current.some(
              item => String(item.id) === id
            )
          ) {
            pendingAbsences.current.push(record)
          }
        })

        if (!bus.running || !journeyRunning.current) return
        if (bus.trip !== currentTrip.current) return
        if (!voiceEnabled) return

        // Find the next stop's actual position in the route list.
        const nextStopIndex = stops.findIndex(
          stop => Number(stop.id) === Number(bus.next_stop_id)
        )

        if (nextStopIndex === -1) return

        // Remove records for the wrong journey or already-passed stops.
        pendingAbsences.current =
          pendingAbsences.current.filter(record => {
            if (record.trip !== bus.trip) return false

            const recordStopIndex = stops.findIndex(
              stop => Number(stop.id) === Number(record.stop_id)
            )

            if (recordStopIndex === -1) return false

            return bus.trip === 'morning'
              ? recordStopIndex >= nextStopIndex
              : recordStopIndex <= nextStopIndex
          })

        // Find absence records whose stops are within 1000 metres.
        const matching = pendingAbsences.current.filter(record => {
          const stop = stops.find(
            item => Number(item.id) === Number(record.stop_id)
          )

          if (!stop) return false

          return getDistance(
            Number(bus.lat),
            Number(bus.lng),
            Number(stop.lat),
            Number(stop.lng)
          ) <= 1000
        })

        if (matching.length === 0) return

        // Announce only students belonging to the closest matching stop.
        const closestRecord = matching
          .map(record => {
            const stop = stops.find(
              item => Number(item.id) === Number(record.stop_id)
            )

            return {
              record,
              stop,
              distance: getDistance(
                Number(bus.lat),
                Number(bus.lng),
                Number(stop.lat),
                Number(stop.lng)
              )
            }
          })
          .sort((a, b) => a.distance - b.distance)[0]

        const selectedStop = closestRecord.stop

        const ready = matching.filter(record =>
          Number(record.stop_id) === Number(selectedStop.id)
        )

        if (ready.length === 0) return

        const names = [
          ...new Set(ready.map(record => record.name))
        ]

        const announcement = t.announcement
          .replace('{stop}', selectedStop.name)
          .replace('{names}', names.join(', '))

        const speech = new SpeechSynthesisUtterance(announcement)

        speech.lang = voiceLocales[language] || 'en-IN'
        speech.rate = 0.9

        ready.forEach(record => {
          announcedIds.current.add(String(record.id))
        })

        saveAnnouncedIds()

        pendingAbsences.current =
          pendingAbsences.current.filter(
            record => !ready.some(
              item => String(item.id) === String(record.id)
            )
          )

        window.speechSynthesis.speak(speech)

      } catch {
        // Keep checking if a temporary request fails.
      } finally {
        checking.current = false
      }
    }

    checkAbsences()

    const interval = setInterval(checkAbsences, 500)

    return () => {
      active = false
      clearInterval(interval)
    }
  }, [voiceEnabled, language])

  async function startJourney() {
    setLoading(true)
    setMessage('')
    setError('')

    try {
      const response = await fetch(SERVER + '/api/driver/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trip: journeyType }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || t.startError)
      }

      journeyRunning.current = true
      currentTrip.current = journeyType

      setJourneyStatus('Running')
      setMessage(t.started)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function endJourney() {
    setLoading(true)
    setMessage('')
    setError('')

    try {
      const response = await fetch(SERVER + '/api/driver/end', {
        method: 'POST',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || t.endError)
      }

      journeyRunning.current = false
      pendingAbsences.current = []

      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }

      setJourneyStatus('Completed')
      setMessage(t.ended)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function changeJourney(type) {
    if (journeyStatus === 'Running' || loading) return

    pendingAbsences.current = []

    setJourneyType(type)
    currentTrip.current = type
    setJourneyStatus('Not Started')
    setMessage('')
    setError('')
  }

  const route =
    journeyType === 'morning'
      ? 'Yenepoya Hostel to YIT Campus'
      : 'YIT Campus to Yenepoya Hostel'

  const translatedStatus =
    journeyStatus === 'Running'
      ? t.running
      : journeyStatus === 'Completed'
        ? t.completed
        : t.notStarted

  return (
    <div className="container driver-dashboard">

      <div className="driver-heading">
        <div>
          <p className="admin-subtitle">{t.subtitle}</p>
          <h1>{t.title}</h1>
          <p className="muted">{t.welcome}</p>
        </div>

        <div className="driver-panel-label">
          <span>🚌</span> {t.panel}
        </div>
      </div>

      <div className="card driver-main-card">

        <div className="driver-section">
          <div className="driver-section-title">
            <span className="driver-icon">🔊</span>
            <div>
              <h3>{t.voiceTitle}</h3>
              <p className="muted">{t.voiceDescription}</p>
            </div>
          </div>

          <button className="btn" onClick={enableVoice}>
            {voiceEnabled ? t.testVoice : t.enableVoice}
          </button>

          <p className="driver-status-line">
            {t.voiceStatus}
            <span className={voiceEnabled ? 'driver-enabled' : 'driver-disabled'}>
              {voiceEnabled ? t.enabled : t.notEnabled}
            </span>
          </p>
        </div>

        <hr />

        <div className="driver-section">
          <div className="driver-section-title">
            <span className="driver-icon">🛣️</span>
            <div>
              <h3>{t.journeyTitle}</h3>
              <p className="muted">{t.journeyDescription}</p>
            </div>
          </div>

          <div className="driver-journey-buttons">
            <button
              className={`btn ${journeyType === 'morning' ? '' : 'btn-light'}`}
              onClick={() => changeJourney('morning')}
              disabled={journeyStatus === 'Running' || loading}
            >
              {t.morning}
            </button>

            <button
              className={`btn ${journeyType === 'evening' ? '' : 'btn-light'}`}
              onClick={() => changeJourney('evening')}
              disabled={journeyStatus === 'Running' || loading}
            >
              {t.evening}
            </button>
          </div>
        </div>

        <hr />

        <div className="driver-section">
          <div className="driver-section-title">
            <span className="driver-icon">📍</span>
            <div>
              <h3>{t.busInfo}</h3>
              <p className="muted">{t.busDescription}</p>
            </div>
          </div>

          <div className="driver-info-box">
            <p><strong>{t.bus}</strong> Bus 1</p>
            <p><strong>{t.route}</strong> {route}</p>
          </div>
        </div>

        <hr />

        <div className="driver-section">
          <div className="driver-section-title">
            <span className="driver-icon">🚦</span>
            <div>
              <h3>{t.journeyStatus}</h3>
              <p className="muted">{t.statusDescription}</p>
            </div>
          </div>

          <div className="driver-journey-status">
            <span className={
              journeyStatus === 'Running'
                ? 'driver-running'
                : journeyStatus === 'Completed'
                  ? 'driver-completed'
                  : 'driver-not-started'
            }>
              {translatedStatus}
            </span>
          </div>

          {journeyStatus !== 'Running' && (
            <button
              className="btn driver-action-btn"
              onClick={startJourney}
              disabled={loading}
            >
              {loading ? t.wait : t.start}
            </button>
          )}

          {journeyStatus === 'Running' && (
            <button
              className="btn driver-end-btn"
              onClick={endJourney}
              disabled={loading}
            >
              {loading ? t.wait : t.end}
            </button>
          )}

          {journeyStatus === 'Completed' && (
            <p className="muted">{t.completedMessage}</p>
          )}

          {message && (
            <p className="driver-success">{message}</p>
          )}

          {error && (
            <p className="error">{error}</p>
          )}
        </div>

        <hr />

        <div className="driver-section">
          <div className="driver-section-title">
            <span className="driver-icon">📱</span>
            <div>
              <h3>{t.boardingTitle}</h3>
              <p className="muted">{t.boardingDescription}</p>
            </div>
          </div>
        </div>

        <hr />

        <div className="driver-section">
          <div className="driver-section-title">
            <span className="driver-icon">📋</span>
            <div>
              <h3>{t.absenceTitle}</h3>
            </div>
          </div>

          {absenceRecords.length === 0 ? (
            <p className="muted">{t.noAbsences}</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left'
              }}>
                <thead>
                  <tr>
                    <th style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>
                      {t.student}
                    </th>
                    <th style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>
                      {t.stop}
                    </th>
                    <th style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>
                      {t.journey}
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {absenceRecords.map(record => (
                    <tr key={record.id}>
                      <td style={{ padding: '10px', borderBottom: '1px solid #eee' }}>
                        {record.name}
                      </td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #eee' }}>
                        {record.stop_name || '-'}
                      </td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #eee' }}>
                        {record.trip === 'morning' ? t.morning : t.evening}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
