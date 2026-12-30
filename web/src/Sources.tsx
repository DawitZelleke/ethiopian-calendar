import type { Source } from './content'

/** The sources of a lesson or an entry. A Ge'ez title stands on its own line, larger than the English under it. */
export function Sources({ sources }: { sources: Source[] }) {
  return (
    <ul className="sources">
      {sources.map((source) => {
        const parts = scripts(source.title)
        // The link sits on the first English part, or on the title itself when it is all in Ge'ez.
        const linked = Math.max(parts.findIndex((p) => !p.geez), 0)
        return (
          <li key={source.title}>
            {parts.map((part, i) => (
              <span key={part.text} className={part.geez ? 'geez' : 'lat'} lang={part.geez ? 'am' : undefined}>
                {source.url && i === linked ? <a href={source.url}>{part.text}</a> : part.text}
              </span>
            ))}
          </li>
        )
      })}
    </ul>
  )
}

/** A title as its runs of Ge'ez and English, without the punctuation that joined them. */
function scripts(title: string): { text: string; geez: boolean }[] {
  return title
    .split(/([\u1200-\u137f][\u1200-\u137f\s:]*[\u1200-\u137f])/)
    .map((text, i) => ({
      geez: i % 2 === 1,
      text: i % 2 === 1 ? text : text.trim().replace(/^\((.*?)\)/, '$1').replace(/^,\s*|,$/g, ''),
    }))
    .filter((part) => part.text !== '')
}
