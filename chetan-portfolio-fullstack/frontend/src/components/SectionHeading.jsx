export default function SectionHeading({ title, text }) {
  return (
    <div className="mb-12 max-w-2xl">
      <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h2>
      {text && <p className="mt-4 text-mute">{text}</p>}
    </div>
  )
}
