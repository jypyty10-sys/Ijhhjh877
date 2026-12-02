export default function ScrollCue() {
  return (
    <div className="scroll-cue" aria-hidden="true">
      <span className="scroll-cue__label">Scroll</span>
      <span className="scroll-cue__track">
        <span className="scroll-cue__fill" />
      </span>
    </div>
  )
}
