import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { MapContainer, TileLayer, CircleMarker, Polyline, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import '../appui.css'

function Recenter({ lat, lng }) {
  const map = useMap()
  useEffect(() => {
    map.setView([lat, lng])
  }, [lat, lng, map])
  return null
}

function Track() {
  const { token } = useParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/track/${token}`)
        const json = await res.json()

        if (!res.ok) {
          setError(json.error || 'Could not load tracking')
          return
        }

        setError('')
        setData(json)
      } catch (err) {
        setError('Cannot reach server')
      }
    }

    load()
    const timer = setInterval(load, 5000)
    return () => clearInterval(timer)
  }, [token])

    if (error) {
    return (
      <div className="ui-page full">
        <p className="tk-center">{error}</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="ui-page full">
        <p className="tk-center">Loading live location...</p>
      </div>
    )
  }

  const last = data.lastLocation
  const lat = last ? Number(last.lat) : null
  const lng = last ? Number(last.lng) : null
  const trail = data.trail.map((p) => [Number(p.lat), Number(p.lng)])
  const active = data.status === 'active'

  return (
    <div className="ui-page full">
      <ThemeToggle className="tk-theme" />
      <div className="ui-wrap" style={{ maxWidth: 560 }}>
        <div className="tk-brand">
          <Logo size={28} /> Nirapod
        </div>

        <div className="tk-head">
          <h2 className="ui-title">{data.name}</h2>
          {active ? (
            <span className="tk-pill live"><i /> SOS active</span>
          ) : (
            <span className="tk-pill safe"><i /> Safe</span>
          )}
        </div>
        <p className="tk-text">
          {active
            ? 'SOS is active. Live location below, updated every 5 seconds.'
            : 'SOS has ended. She is safe.'}
        </p>

        {last ? (
          <div className="tk-map">
            <MapContainer center={[lat, lng]} zoom={16}>
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Polyline positions={trail} pathOptions={{ color: '#d62828' }} />
              <CircleMarker
                center={[lat, lng]}
                radius={10}
                pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#d62828', fillOpacity: 1 }}
              />
              <Recenter lat={lat} lng={lng} />
            </MapContainer>
          </div>
        ) : (
          <p className="ui-empty">Waiting for the first location...</p>
        )}

        {active && <p className="tk-note">In danger? Call 999 and share this page with the police.</p>}
      </div>
    </div>
  )
}

export default Track