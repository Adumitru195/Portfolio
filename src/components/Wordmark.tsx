/**
 * The anatomy.of.design wordmark: lowercase Cabinet Grotesk with tight
 * tracking. "anatomy" and "design" carry the weight; "of" and the two dots
 * recede in the secondary grey; "design" carries the cobalt, so the name reads as three words on one line.
 * Sized by the parent's font size.
 */
export default function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-display leading-none tracking-[-0.045em] text-text-primary whitespace-nowrap ${className}`}>
      <span className="font-bold">anatomy</span>
      <span className="font-medium text-text-tone tracking-[-0.06em]">.</span>
      <span className="font-medium text-text-tone">of</span>
      <span className="font-medium text-text-tone tracking-[-0.06em]">.</span>
      <span className="font-bold text-cobalt">design</span>
    </span>
  )
}
