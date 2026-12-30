import { useEffect } from 'react'

/**
 * Follows a link into a page, such as /about#parishes. The browser looks for the section before
 * React has drawn it, so it is looked for again once the page is ready.
 */
export function useHash(ready: boolean) {
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (ready && id) document.getElementById(id)?.scrollIntoView()
  }, [ready])
}
