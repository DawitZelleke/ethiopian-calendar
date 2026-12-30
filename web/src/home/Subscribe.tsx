import { useState } from 'react'
import { feedLinks } from './feedLinks'
import './home.css'

/** Lets visitors add every fast and feast to their own calendar. */
export function Subscribe() {
  const [copied, setCopied] = useState(false)
  const links = feedLinks(window.location.host)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.https)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link:', links.https)
    }
  }

  return (
    <section className="passage" id="subscribe" aria-labelledby="subscribe-h">
      <div className="frame">
        <h2 id="subscribe-h">Add to your calendar</h2>
        <div>
          <div className="read">
            <p>
              Every fast and feast for the next three years, including the Wednesday and Friday fasts. Your
              calendar keeps it up to date.
            </p>
          </div>
          <p className="actions">
            <a className="btn" href={links.google} target="_blank" rel="noreferrer">
              Google Calendar
            </a>
            <a className="btn" href={links.webcal}>
              Apple / Outlook
            </a>
            <button className="copy" type="button" onClick={copy} aria-live="polite">
              {copied ? 'Copied' : 'Copy link'}
            </button>
          </p>
        </div>
      </div>
    </section>
  )
}
