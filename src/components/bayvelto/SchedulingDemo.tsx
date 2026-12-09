import { useMemo, useState, type CSSProperties } from 'react'
import { ArrowCounterClockwise, CheckCircle, WarningCircle } from '@phosphor-icons/react'
import {
  DEMO_TODAY,
  GRID_MINUTES,
  SHOP_CLOSE,
  SHOP_DAY_MINUTES,
  SHOP_OPEN,
  addDays,
  dateLabel,
  dayJobs,
  demoBays,
  demoBookingJob,
  demoStaff,
  findConflict,
  money,
  suggestSlot,
  timeLabel,
  type BayId,
  type DemoJob,
  type Proposal,
} from '@/lib/bayveltoDemo'
import { useReducedMotionPreference } from '@/hooks/useReducedMotionPreference'
import '@/components/bayvelto/bayvelto.css'

// The prototype opens its booking dialog on exactly this proposal: WO-1052 on
// Monday at 9:00 AM in Bay 02 with Maya Chen, which WO-1048 already holds.
const START: Proposal = { date: DEMO_TODAY, start: 540, bay: 'B2', staff: 'Maya Chen' }
const DATES = [0, 1, 2].map((offset) => addDays(DEMO_TODAY, offset))
const TIMES = Array.from({ length: (SHOP_CLOSE - SHOP_OPEN) / GRID_MINUTES }, (_, i) => SHOP_OPEN + i * GRID_MINUTES)
const HOUR_TICKS = Array.from({ length: SHOP_DAY_MINUTES / 60 }, (_, i) => SHOP_OPEN + i * 60)

const place = (start: number, duration: number): CSSProperties =>
  ({ '--l': ((start - SHOP_OPEN) / SHOP_DAY_MINUTES) * 100, '--w': (duration / SHOP_DAY_MINUTES) * 100 }) as CSSProperties

export default function SchedulingDemo({ notice }: { notice: string }) {
  const subject = demoBookingJob
  const reduce = useReducedMotionPreference()
  const [proposal, setProposal] = useState<Proposal>(START)
  const [confirmed, setConfirmed] = useState(false)

  const update = (patch: Partial<Proposal>) => {
    setProposal((current) => ({ ...current, ...patch }))
    setConfirmed(false)
  }
  // Bay and technician are independent fields, as in the prototype.
  const changeBay = (bay: BayId) => update({ bay })

  const conflict = useMemo(() => findConflict(subject, proposal), [subject, proposal])
  const suggestion = useMemo(() => (conflict ? suggestSlot(subject, proposal) : null), [subject, proposal, conflict])
  const end = proposal.start + subject.duration

  const booked = useMemo(() => dayJobs(proposal.date), [proposal.date])
  const blockedId = conflict?.blockedBy?.id

  const applySuggestion = () => {
    if (!suggestion) return
    setProposal(suggestion)
    setConfirmed(false)
  }
  const reset = () => {
    setProposal(START)
    setConfirmed(false)
  }

  const ghostState = confirmed ? 'booked' : conflict ? 'conflict' : 'free'
  const ghostInBay = proposal.start >= SHOP_OPEN && end <= SHOP_CLOSE

  return (
    <div className={`bv bv-shell ${reduce ? 'bv-reduce' : ''}`} data-theme="dark">
      <div className="bv-toolbar">
        <div>
          <p className="bv-eyebrow">Schedule booking · {subject.id}</p>
          <p className="bv-shop">
            {subject.vehicle} · {subject.duration / 60} hours · {money(subject.price)}
          </p>
        </div>
        <div className="bv-controls">
          <span className="bv-demo-tag">Simulation · nothing is saved</span>
          <button type="button" className="bv-btn" onClick={reset}>
            <ArrowCounterClockwise size={16} aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="bv-body">
        <form className="bv-form" onSubmit={(event) => event.preventDefault()} aria-label="Proposed booking">
          <div className="bv-field">
            <label htmlFor="bv-date">Date</label>
            <select id="bv-date" value={proposal.date} onChange={(event) => update({ date: event.target.value })}>
              {DATES.map((date) => (
                <option key={date} value={date}>
                  {dateLabel(date)}
                </option>
              ))}
            </select>
          </div>
          <div className="bv-field">
            <label htmlFor="bv-time">Start time</label>
            <select id="bv-time" value={proposal.start} onChange={(event) => update({ start: Number(event.target.value) })}>
              {TIMES.map((time) => (
                <option key={time} value={time}>
                  {timeLabel(time)}
                </option>
              ))}
            </select>
          </div>
          <div className="bv-field">
            <label htmlFor="bv-bay">Service bay</label>
            <select id="bv-bay" value={proposal.bay} onChange={(event) => changeBay(event.target.value as BayId)}>
              {demoBays.map((bay) => (
                <option key={bay.id} value={bay.id}>
                  {bay.name} · {bay.type}
                </option>
              ))}
            </select>
          </div>
          <div className="bv-field">
            <label htmlFor="bv-tech">Technician</label>
            <select id="bv-tech" value={proposal.staff} onChange={(event) => update({ staff: event.target.value })}>
              {demoStaff.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </form>

        <div className="bv-tl-scroll" tabIndex={0} role="region" aria-label={`Bay schedule for ${dateLabel(proposal.date)}, scrolls sideways`}>
          <div className="bv-tl">
            <div className="bv-tl-head" aria-hidden="true">
              <span />
              <div className="bv-tl-ticks">
                {HOUR_TICKS.map((hour) => (
                  <span key={hour}>{timeLabel(hour).replace(':00 ', '')}</span>
                ))}
              </div>
            </div>
            {demoBays.map((bay) => (
              <div key={bay.id} className="bv-tl-row">
                <div className="bv-tl-name">
                  <strong>{bay.name}</strong>
                  <span className="bv-small">{bay.staff}</span>
                </div>
                <div className="bv-tl-track">
                  {booked
                    .filter((job) => job.bay === bay.id)
                    .map((job: DemoJob) => (
                      <div key={job.id} className={`bv-block ${job.id === blockedId ? 'bv-block-hit' : ''}`} style={place(job.start ?? SHOP_OPEN, job.duration)} title={`${job.id} · ${job.service}`}>
                        <span>{job.id}</span>
                      </div>
                    ))}
                  {proposal.bay === bay.id && ghostInBay && (
                    <div className={`bv-block bv-ghost bv-ghost-${ghostState}`} style={place(proposal.start, subject.duration)}>
                      <span>{subject.id} {confirmed ? 'booked' : 'proposed'}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`bv-feedback ${confirmed ? 'bv-feedback-ok' : conflict ? 'bv-feedback-warn' : 'bv-feedback-ok'}`} role="status" aria-live="polite">
          {confirmed ? (
            <>
              <CheckCircle size={22} weight="fill" aria-hidden="true" />
              <div>
                <strong>Booking confirmed (simulated)</strong>
                <p>
                  {dateLabel(proposal.date)}, {timeLabel(proposal.start)} to {timeLabel(end)} · {demoBays.find((b) => b.id === proposal.bay)?.name} · {proposal.staff}. In the prototype this would be saved to the browser; here nothing is stored.
                </p>
              </div>
            </>
          ) : conflict ? (
            <>
              <WarningCircle size={22} weight="fill" aria-hidden="true" />
              <div>
                <strong>{conflict.kind === 'bay' || conflict.kind === 'technician' ? 'Booking conflict' : 'Can’t book this time'}</strong>
                <p>{conflict.message}</p>
                {suggestion && (
                  <p>
                    Suggested: {dateLabel(suggestion.date)}, {timeLabel(suggestion.start)} to {timeLabel(suggestion.start + subject.duration)}.
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <CheckCircle size={22} weight="fill" aria-hidden="true" />
              <div>
                <strong>Available</strong>
                <p>
                  {dateLabel(proposal.date)}, {timeLabel(proposal.start)} to {timeLabel(end)}, bay and technician are free.
                </p>
              </div>
            </>
          )}
        </div>

        <div className="bv-actions">
          {conflict && suggestion && !confirmed && (
            <button type="button" className="bv-btn" onClick={applySuggestion}>
              Use suggested slot
            </button>
          )}
          <button type="button" className="bv-btn bv-btn-primary" disabled={Boolean(conflict) || confirmed} onClick={() => setConfirmed(true)}>
            Confirm booking
          </button>
        </div>
        <p className="bv-note">{notice}</p>
      </div>
    </div>
  )
}
