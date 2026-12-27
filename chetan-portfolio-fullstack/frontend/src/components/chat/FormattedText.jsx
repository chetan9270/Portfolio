// Renders the small subset of markdown that the assistant uses (**bold**, "- " bullets, headings)
// as real React elements. No HTML is injected, so model output can never run scripts.
function inline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4
      ? <strong key={i} className="font-semibold text-white">{part.slice(2, -2)}</strong>
      : part
  )
}

const BULLET = /^\s*[-*•]\s+/
const HEADING = /^\s*#{1,4}\s+/

export default function FormattedText({ text }) {
  const blocks = []
  let list = null
  for (const line of String(text).replace(/\r/g, '').split('\n')) {
    if (BULLET.test(line)) {
      if (!list) { list = []; blocks.push({ type: 'list', items: list }) }
      list.push(line.replace(BULLET, ''))
      continue
    }
    list = null
    if (!line.trim()) continue
    blocks.push(HEADING.test(line) ? { type: 'heading', text: line.replace(HEADING, '') } : { type: 'p', text: line })
  }
  return (
    <div className="space-y-2">
      {blocks.map((b, i) =>
        b.type === 'list'
          ? <ul key={i} className="list-disc space-y-1 pl-5">{b.items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ul>
          : b.type === 'heading'
            ? <p key={i} className="font-medium text-white">{inline(b.text)}</p>
            : <p key={i}>{inline(b.text)}</p>
      )}
    </div>
  )
}
