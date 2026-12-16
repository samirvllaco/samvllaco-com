import { BOOK_SVG } from "../lib/bookArt";

// The ebook as one of the chrome objects, in the same material as the free-tool thumbnails (owner Loom, 15 Dec 2026).
// Inline rather than a picture, so the cover can swing open from the spine on hover ("please keep the animated version
// so on hover we should see the animated. On this card is pretty, pretty important"). Drawn, so it stays sharp at any
// size and weighs about 3 KB.
export default function BookThumb() {
  return <svg className="bkt" viewBox="0 0 800 500" width="800" height="500" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: BOOK_SVG }} />;
}
