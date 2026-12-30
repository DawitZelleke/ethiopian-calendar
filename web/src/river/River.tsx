import { useState, type CSSProperties, type ReactNode } from 'react'
import type { Photo } from './photos'

/** CSS custom properties as a style, e.g. vars({ '--n': 3 }). */
const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties

/** A page: its photograph held still behind it, and the page itself passing over. */
export function Page({
  photo,
  tall = false,
  children,
}: {
  photo: Photo
  /** The photograph fills the first screen, as on Today, instead of a short band. */
  tall?: boolean
  children: ReactNode
}) {
  const [ready, setReady] = useState(false)

  return (
    <div className={tall ? 'page is-tall' : 'page'}>
      <div className={ready ? 'picture is-ready' : 'picture'} aria-hidden="true">
        <div className="reel">
          <Picture photo={photo} at={tall ? photo.screen : photo.band} tall={tall} first onReady={() => setReady(true)} />
        </div>
      </div>
      <main id="content">{children}</main>
    </div>
  )
}

/**
 * The top of a page: its title lettered into the river, Ge'ez first and largest.
 * While the title is still being fetched, leave the name out: the band keeps its height.
 */
export function Band({
  photo,
  geez,
  name,
  under,
}: {
  photo: Photo
  geez?: string
  name?: string
  /** A line under the title. */
  under?: string
}) {
  return (
    <section className="band deep">
      <div>
        {name ? (
          <h1>
            {geez && (
              <span className="geez letter" lang="am">
                {geez}
              </span>
            )}
            <span className="lat letter" style={vars({ '--i': 1 })}>
              {name}
            </span>
          </h1>
        ) : (
          <p className="unseen" role="status">
            Loading…
          </p>
        )}
        {name && under && (
          <p className="weekday letter" style={vars({ '--i': 2 })}>
            {under}
          </p>
        )}
      </div>
      <p className="caption letter" style={vars({ '--i': 3 })}>
        <span className="cap-what">{photo.what}</span>
        <span>
          Photo: <a href={photo.source}>{photo.by}</a>, <a href={photo.licenceUrl}>{photo.licence}</a>
        </span>
      </p>
    </section>
  )
}

/** The page's river seen a second time, with a line lettered into it. */
export function RiverWindow({ photo, children }: { photo: Photo; children: ReactNode }) {
  return (
    <div className="window">
      {/* Where the browser can, the second copy holds still while the page moves. */}
      {['reel', 'reel held'].map((reel) => (
        <div key={reel} className={reel} aria-hidden="true">
          <Picture photo={photo} at={photo.screen} tall />
        </div>
      ))}
      <div className="frame">{children}</div>
    </div>
  )
}

function Picture({
  photo,
  at,
  tall,
  first = false,
  onReady,
}: {
  photo: Photo
  at: string
  tall: boolean
  first?: boolean
  onReady?: () => void
}) {
  return (
    <img
      className="pic"
      alt=""
      src={`/nile/${photo.file}.webp`}
      srcSet={`/nile/${photo.file}-1280.webp 1280w, /nile/${photo.file}.webp 1920w`}
      // On a narrow screen the frame is taller than the photograph, so the photograph is drawn wider than the screen.
      sizes={`(max-width: 899px) ${tall ? 235 : 135}vw, 100vw`}
      fetchPriority={first ? 'high' : undefined}
      decoding="async"
      style={vars({ '--pos-wide': at, '--pos-narrow': photo.narrow })}
      ref={(img) => {
        // A picture already in the browser's cache can finish before React listens for it.
        if (img?.complete && img.naturalWidth > 0) onReady?.()
      }}
      onLoad={onReady}
    />
  )
}
