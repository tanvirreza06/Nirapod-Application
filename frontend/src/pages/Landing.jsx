import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../landing.css'
import ThemeToggle from '../components/ThemeToggle'

function Shield({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 56" aria-hidden="true">
      <defs>
        <linearGradient id="shg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff4d6d" />
          <stop offset="1" stopColor="#9f1239" />
        </linearGradient>
      </defs>
      <path d="M24 2 4 9v17c0 15 9 25 20 28 11-3 20-13 20-28V9L24 2Z" fill="url(#shg)" />
      <path d="M16 40V17h4.2l11.6 15V17H36v23h-4.2L20.2 25v15H16Z" fill="#fff" />
    </svg>
  )
}

const STEPS = [
  { t: 'Add people you trust', d: 'Save up to 5 contacts. They are the only ones who get your alerts.' },
  { t: 'Press SOS, or let Nirapod do it', d: 'Tap the button, shake your phone, or let a safety timer run out. Nirapod starts sharing your location.' },
  { t: 'They follow you live', d: 'Your contacts get a private link. The map updates every 5 seconds and shows the path you took.' },
  { t: 'You end it with your PIN', d: 'Only your PIN stops an alert. The link stops working after 24 hours.' },
]

const FEATURES = [
  {
    id: 'sos', name: 'SOS button',
    sum: 'One tap starts an alert.',
    how: [
      'Press the big SOS button on your home screen.',
      'Nirapod creates a private tracking link and sends it to all your contacts at once.',
      'Your location is sent again every 5 seconds until you stop it.',
    ],
    limit: 'Stopping needs your PIN, so nobody else can quietly switch it off. The phone needs internet to send updates.',
  },
  {
    id: 'live', name: 'Live tracking link',
    sum: 'Contacts watch you on a map, no account needed.',
    how: [
      'Each alert gets its own random link. Contacts open it in any browser.',
      'The page refreshes every 5 seconds and draws the route you have travelled.',
      'The link expires 24 hours after the alert starts.',
    ],
    limit: 'Anyone who has the link can see the map, so it only goes to the contacts you chose.',
  },
  {
    id: 'shake', name: 'Shake to alert',
    sum: 'Start an alert without finding the button.',
    how: [
      'Shake your phone hard 3 times within about 1.5 seconds.',
      'A 10 second countdown starts. Enter your PIN to cancel a false alarm.',
      'If you do nothing, the alert starts by itself.',
    ],
    limit: 'In a browser it works while Nirapod is open on screen. The Android app also works with the screen locked.',
  },
  {
    id: 'timer', name: 'Safety timer',
    sum: 'Set it before a risky trip. Forget it if you arrive safely.',
    how: [
      'Pick a time from 1 minute to 12 hours, for example your walk home.',
      'The timer runs on our server, so it keeps going even if your phone dies.',
      'Cancel it with your PIN when you arrive. If you do not, an alert goes out with the place you started from.',
    ],
    limit: 'The alert shows where you started the timer, not where you are now.',
  },
  {
    id: 'lost', name: 'Signal lost alert',
    sum: 'Silence is treated as a warning too.',
    how: [
      'While an alert is active, your phone checks in with the server every few seconds.',
      'If we hear nothing for 60 seconds, your contacts get a "signal lost" message with your last known place.',
    ],
    limit: 'A tunnel or weak network can also cause this, so contacts are told it may be a false alarm.',
  },
  {
    id: 'call', name: 'Call 999',
    sum: 'Reach emergency services from the same screen.',
    how: [
      'Tap Call 999 and your phone opens its dialer with the number filled in.',
      'You can call while your location is already being shared.',
    ],
    limit: 'Nirapod does not contact the police for you. It helps the people you trust find you.',
  },
  {
    id: 'contacts', name: 'Trusted contacts',
    sum: 'Choose exactly who is told.',
    how: [
      'Add a name, phone number, email or Telegram ID. Up to 5 people.',
      'Telegram and email alerts both carry the tracking link.',
      'Each Telegram contact presses Start on the Nirapod bot once, so Telegram allows it to message them.',
    ],
    limit: 'The first alert email can land in the spam folder. Ask your contacts to check it once.',
  },
]

const APK_URL = 'https://github.com/tanvirreza06/Nirapod-Application/releases/latest/download/Nirapod.apk'

const APP_STEPS = [
  'Download the file on your Android phone.',
  'Open it. If Android asks, allow installs from your browser. If Play Protect warns, choose Install anyway.',
  'Open Nirapod, log in, and allow notifications and location all the time.',
  'In Settings, Apps, Nirapod, set battery to Unrestricted. Then turn on shake protection on the SOS page.',
]

const FAQ = [
  ['How do my contacts get alerts on Telegram?', 'In Contacts, tick "Invite this person on Telegram" and send them the link. When they open it and press Start, they are connected. No ID is needed. A contact with an email also gets alerts by email.'],
  ['Does my contact need to install Nirapod?', 'No. They only need Telegram or an email address. They get a link that shows your live location in any browser.'],
  ['Do I need to install anything?', 'No. Nirapod runs in your browser. There is also an Android app that opens the same service.'],
  ['Are you tracking me all the time?', 'No. Your location is only shared while an SOS is active or a safety timer alert fires. Otherwise nothing is recorded.'],
  ['Who can see my location?', 'Only people who have your alert link. Each link is random, belongs to one alert, and expires after 24 hours.'],
  ['What if I press SOS by mistake?', 'Stop it with your PIN. Shake alerts also give you a 10 second window to cancel before anything is sent.'],
  ['Is this a replacement for 999?', 'No. If you are in danger, call 999. Nirapod makes sure the people you trust know where you are.'],
  ['The first load is slow. Why?', 'Our free server goes to sleep after 15 minutes of no use. The first request can take about 30 seconds to wake it. After that it is fast.'],
]

function go(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function Landing() {
  const [fi, setFi] = useState(0)
  const [open, setOpen] = useState(0)
  const f = FEATURES[fi]

  return (
    <div className="lp">
      <header className="lp-head">
        <div className="lp-wrap lp-head-in">
          <button className="lp-brand" onClick={() => go('top')} aria-label="Nirapod home">
            <Shield /> <span>Nirapod</span>
          </button>
          <nav className="lp-nav" aria-label="Sections">
            <button onClick={() => go('how')}>How it works</button>
            <button onClick={() => go('features')}>Features</button>
            <button onClick={() => go('limits')}>Limits</button>
            <button onClick={() => go('android')}>Android app</button>
            <button onClick={() => go('faq')}>FAQ</button>
          </nav>
          <div className="lp-head-cta">
            <ThemeToggle />
            <Link to="/login" className="lp-btn lp-btn-ghost">Log in</Link>
            <Link to="/signup" className="lp-btn lp-btn-red">Get started</Link>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="lp-hero">
          <div className="lp-wrap lp-hero-grid">
            <div>
              <h1>One press, and the people you trust know where you are.</h1>
              <p className="lp-lead">
                Nirapod is a free safety app for women. When something feels wrong, it shares your live location with the contacts you chose, and keeps doing it until you say you are safe.
              </p>
              <div className="lp-actions">
                <Link to="/signup" className="lp-btn lp-btn-red lp-btn-lg">Create free account</Link>
                <button className="lp-btn lp-btn-ghost lp-btn-lg" onClick={() => go('how')}>See how it works</button>
              </div>
              <ul className="lp-facts">
                <li>Free to use</li>
                <li>Works in any browser</li>
                <li>Shares location only during an alert</li>
              </ul>
            </div>

            <div className="lp-demo" aria-label="Example of an active alert">
              <div className="lp-demo-top">
                <span className="lp-live"><i /> SOS active</span>
                <span className="lp-clock">Updated 5s ago</span>
              </div>
              <svg className="lp-map" viewBox="0 0 400 260" role="img" aria-label="Route on a map">
                <g className="lp-streets">
                  <path d="M0 60H400M0 130H400M0 200H400M70 0V260M170 0V260M270 0V260M350 0V260" />
                </g>
                <path className="lp-route" d="M40 220 L70 200 L70 130 L170 130 L170 60 L270 60 L270 130 L350 130" />
                <circle className="lp-ring" cx="350" cy="130" r="10" />
                <circle className="lp-ring lp-ring2" cx="350" cy="130" r="10" />
                <circle cx="350" cy="130" r="8" fill="#e11d48" stroke="#fff" strokeWidth="3" />
                <circle cx="40" cy="220" r="5" fill="#9aa4c2" />
              </svg>
              <div className="lp-demo-list">
                <div><b>Alert sent</b><span>3 contacts notified</span></div>
                <div><b>Tracking link</b><span>Valid for 24 hours</span></div>
                <div><b>To stop</b><span>Enter your PIN</span></div>
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="lp-sec">
          <div className="lp-wrap">
            <h2>How Nirapod works</h2>
            <p className="lp-sub">Four steps, from setup to safe. You do the first one once.</p>
            <ol className="lp-steps">
              {STEPS.map((s, i) => (
                <li key={s.t}>
                  <span className="lp-num">{i + 1}</span>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="features" className="lp-sec lp-alt">
          <div className="lp-wrap">
            <h2>Every feature, and how it behaves</h2>
            <p className="lp-sub">Pick a feature to see exactly what it does and where it stops working.</p>
            <div className="lp-feat">
              <div className="lp-tabs" role="tablist" aria-label="Features">
                {FEATURES.map((x, i) => (
                  <button
                    key={x.id}
                    role="tab"
                    aria-selected={i === fi}
                    className={i === fi ? 'on' : ''}
                    onClick={() => setFi(i)}
                  >
                    <b>{x.name}</b>
                    <span>{x.sum}</span>
                  </button>
                ))}
              </div>
              <div className="lp-panel" role="tabpanel">
                <h3>{f.name}</h3>
                <p className="lp-panel-sum">{f.sum}</p>
                <h4>How it works</h4>
                <ul>{f.how.map((h) => <li key={h}>{h}</li>)}</ul>
                <div className="lp-note">
                  <h4>Good to know</h4>
                  <p>{f.limit}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="limits" className="lp-sec">
          <div className="lp-wrap">
            <h2>What Nirapod cannot do yet</h2>
            <p className="lp-sub">We would rather tell you now than surprise you later.</p>
            <div className="lp-limits">
              <div><h3>Shake with a locked screen</h3><p>Works only in the Android app, and some phones stop background apps. A browser needs the screen open. There is no iPhone app.</p></div>
              <div><h3>Email can land in spam</h3><p>The first alert email may go to the spam folder. Ask your contacts to check it, and use Telegram for the fastest alert.</p></div>
              <div><h3>No internet, no alert</h3><p>Updates need a data or Wi-Fi connection. If the signal drops, contacts see your last known place.</p></div>
              <div><h3>Not an emergency service</h3><p>Nirapod informs your contacts. In danger, call 999 first.</p></div>
            </div>
          </div>

        </section>

                <section id="android" className="lp-sec">
          <div className="lp-wrap">
            <h2>Get the Android app</h2>
            <p className="lp-sub">
              The website works on any phone. The Android app adds shake detection while the screen is locked.
            </p>
            <div className="lp-app">
              <ol className="lp-appsteps">
                {APP_STEPS.map((t, i) => (
                  <li key={t}>
                    <span className="lp-stepn">{i + 1}</span>
                    <p>{t}</p>
                  </li>
                ))}
              </ol>
              <div className="lp-dl">
                <h3>Nirapod for Android</h3>
                <p>About 5 MB. Not on the Play Store yet, so Android may warn about an unknown app. Choose Install anyway.</p>
                <a href={APK_URL} download className="lp-btn lp-btn-red lp-btn-lg">Download Nirapod.apk</a>
                <p className="lp-dl-note">iPhone: use the website. Shake detection with a locked screen is not available there.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="lp-sec lp-alt">
          <div className="lp-wrap lp-faq-wrap">
            <h2>Questions</h2>
            <div className="lp-faq">
              {FAQ.map(([q, a], i) => (
                <div key={q} className={open === i ? 'open' : ''}>
                  <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{q}</button>
                  {open === i && <p>{a}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-final">
          <div className="lp-wrap">
            <Shield size={52} />
            <h2>Set it up now, while you are calm.</h2>
            <p>It takes about two minutes: make an account, add your contacts, set a PIN.</p>
            <div className="lp-actions lp-center">
              <Link to="/signup" className="lp-btn lp-btn-red lp-btn-lg">Create free account</Link>
              <Link to="/login" className="lp-btn lp-btn-ghost lp-btn-lg">I already have an account</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-foot">
        <div className="lp-wrap">
          <span><Shield size={20} /> Nirapod</span>
          <span>A university project for the Tools course. In danger, call 999.</span>
        </div>
      </footer>
    </div>
  )
}