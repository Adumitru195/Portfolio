import { useEffect, useMemo, useState } from 'react'
import { ArrowCounterClockwise, Moon, Sun } from '@phosphor-icons/react'
import {
  DEMO_TODAY,
  SHOP_DAY_MINUTES,
  computeOverview,
  dateLabel,
  dayJobs,
  demoBays,
  hourlySchedule,
  money,
  timeLabel,
  type DemoJob,
} from '@/lib/bayveltoDemo'
import { useCountUp, useInViewOnce } from '@/components/bayvelto/motion'
import { useReducedMotionPreference } from '@/hooks/useReducedMotionPreference'
import '@/components/bayvelto/bayvelto.css'

type Theme = 'dark' | 'light'

const pad2 = (value: number) => String(value).padStart(2, '0')
// Money counts in whole dollars, so no half-way frame shows odd cents.
const dollars = (value: number) => money(value * 100)

// An animated number with a plain-text twin for assistive tech, so the final
// value is always readable whether or not the count has finished.
function Counter({ value, format, active }: { value: number; format: (n: number) => string; active: boolean }) {
  const shown = useCountUp(value, active)
  return (
    <>
      <span aria-hidden="true">{format(shown)}</span>
      <span className="bv-sr">{format(value)}</span>
    </>
  )
}

function Metric({ label, value, format, context, index, active }: { label: string; value: number; format: (n: number) => string; context: string; index: number; active: boolean }) {
  return (
    <div className="bv-metric bv-rise" style={{ '--bv-i': index } as React.CSSProperties}>
      <p className="bv-metric-label">{label}</p>
      <p className="bv-metric-value">
        <Counter value={value} format={format} active={active} />
      </p>
      <p className="bv-metric-context">{context}</p>
    </div>
  )
}

const pillClass = (status: string) => `bv-pill bv-pill-${status.toLowerCase().replace(/\s+/g, '-')}`
const segClass = ['bv-seg-b1', 'bv-seg-b2', 'bv-seg-b3']

function jobsAtHour(job: DemoJob) {
  return `${job.id} · ${job.vehicle} · ${job.service} · ${demoBays.find((bay) => bay.id === job.bay)?.name}`
}

export default function LiveDashboard() {
  const [theme, setTheme] = useState<Theme>('dark')
  const reduce = useReducedMotionPreference()
  const [selected, setSelected] = useState<number | null>(null)
  const [ref, inView] = useInViewOnce<HTMLDivElement>('-8% 0px')
  // `armed` drives the entrance. Replay drops it for a frame, then raises it again.
  const [armed, setArmed] = useState(inView)
  useEffect(() => {
    if (inView) setArmed(true)
  }, [inView])
  const replay = () => {
    setArmed(false)
    requestAnimationFrame(() => requestAnimationFrame(() => setArmed(true)))
  }

  const overview = useMemo(() => computeOverview(), [])
  const hours = useMemo(() => hourlySchedule(), [])
  const todays = useMemo(() => dayJobs(DEMO_TODAY), [])
  const maxLoad = demoBays.length * 60
  const picked = selected === null ? null : hours[selected]

  return (
    <div ref={ref} className={`bv bv-shell ${armed ? '' : 'bv-pending'} ${reduce ? 'bv-reduce' : ''}`} data-theme={theme}>
      <div>
        <div>
          <div className="bv-toolbar">
            <div>
              <p className="bv-eyebrow">Owner overview · {dateLabel(DEMO_TODAY)}, 2026</p>
              <p className="bv-shop">Northline Detail Studio</p>
            </div>
            <div className="bv-controls">
              <span className="bv-demo-tag">Fictional demo data</span>
              <div className="bv-segment" role="group" aria-label="Dashboard theme">
                <button type="button" className="bv-btn" aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}>
                  <Moon size={16} aria-hidden="true" />
                  Dark
                </button>
                <button type="button" className="bv-btn" aria-pressed={theme === 'light'} onClick={() => setTheme('light')}>
                  <Sun size={16} aria-hidden="true" />
                  Light
                </button>
              </div>
              <button type="button" className="bv-btn" onClick={replay}>
                <ArrowCounterClockwise size={16} aria-hidden="true" />
                Replay
              </button>
            </div>
          </div>

          <div className="bv-body">
            <div className="bv-metrics">
              <Metric index={0} active={armed} label="Today’s bookings" value={overview.todaysBookings} format={pad2} context={`${overview.awaitingArrival} awaiting arrival`} />
              <Metric index={1} active={armed} label="Active work orders" value={overview.activeOrders} format={pad2} context={`${overview.readyForPickup} ready for pickup`} />
              <Metric index={2} active={armed} label="Revenue · month" value={overview.monthRevenue / 100} format={dollars} context="Paid demo invoices · December" />
              <Metric index={3} active={armed} label="Outstanding invoices" value={overview.outstanding / 100} format={dollars} context={`${overview.unpaidInvoices} unpaid invoice`} />
            </div>

            <div className="bv-grid">
              <section className="bv-panel bv-rise" style={{ '--bv-i': 4 } as React.CSSProperties} aria-labelledby="bv-capacity-title">
                <div className="bv-panel-head">
                  <h3 id="bv-capacity-title">Bay capacity</h3>
                  <span className="bv-small">{SHOP_DAY_MINUTES / 60}-hour shop day</span>
                </div>
                <ul className="bv-capacity">
                  {overview.capacity.map(({ bay, percent, hours: booked }, i) => (
                    <li key={bay.id}>
                      <div className="bv-capacity-top">
                        <strong>
                          {bay.name} · {bay.type}
                        </strong>
                        <span className="bv-accent">{percent}%</span>
                      </div>
                      <div className="bv-track" role="progressbar" aria-label={`${bay.name} capacity`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                        <div className="bv-fill" style={{ '--bv-fill': percent / 100, '--bv-i': i } as React.CSSProperties} />
                      </div>
                      <p className="bv-small" style={{ margin: '5px 0 0' }}>
                        {booked.toFixed(1)} / {SHOP_DAY_MINUTES / 60} hours booked
                      </p>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="bv-panel bv-rise" style={{ '--bv-i': 5 } as React.CSSProperties} aria-labelledby="bv-hours-title">
                <div className="bv-panel-head">
                  <h3 id="bv-hours-title">Booked bay time by hour</h3>
                  <span className="bv-small">Select an hour for details</span>
                </div>
                <ol className="bv-chart">
                  {hours.map((slot, i) => {
                    const total = slot.perBay.reduce((a, b) => a + b, 0)
                    const description = `${slot.label}: ${total} of ${maxLoad} bay minutes booked. ${demoBays.map((bay, b) => `${bay.name} ${slot.perBay[b]} minutes`).join(', ')}.`
                    return (
                      <li key={slot.hour} className="bv-chart-col">
                        <button type="button" className="bv-chart-hit" aria-pressed={selected === i} aria-label={description} onClick={() => setSelected(selected === i ? null : i)}>
                          {slot.perBay.map((minutes, b) => (
                            <span
                              key={demoBays[b].id}
                              className={`bv-seg ${segClass[b]}`}
                              style={{ '--bv-h': (minutes / maxLoad) * 100, '--bv-i': i } as React.CSSProperties}
                            />
                          ))}
                        </button>
                        <span className="bv-chart-label" aria-hidden="true">
                          {slot.label.replace(':00 ', '')}
                        </span>
                      </li>
                    )
                  })}
                </ol>
                <ul className="bv-legend" aria-label="Chart key">
                  {demoBays.map((bay, b) => (
                    <li key={bay.id}>
                      <span className={`bv-swatch ${segClass[b]}`} aria-hidden="true" />
                      {bay.name}
                    </li>
                  ))}
                </ul>
                <div className="bv-detail" role="status" aria-live="polite">
                  {picked ? (
                    <>
                      <strong>
                        {picked.label} · {picked.perBay.reduce((a, b) => a + b, 0)} of {maxLoad} bay minutes booked
                      </strong>
                      {picked.jobs.length ? (
                        <ul>
                          {picked.jobs.map((job) => (
                            <li key={job.id}>{jobsAtHour(job)}</li>
                          ))}
                        </ul>
                      ) : (
                        <span className="bv-small">Nothing is booked in this hour.</span>
                      )}
                    </>
                  ) : (
                    <span className="bv-small">Each column stacks the minutes booked in that hour, by bay. The values come from the same fictional work orders as the table below.</span>
                  )}
                </div>
              </section>
            </div>

            <section className="bv-panel bv-rise" style={{ '--bv-i': 6 } as React.CSSProperties} aria-labelledby="bv-orders-title">
              <div className="bv-panel-head">
                <h3 id="bv-orders-title">Today’s work orders</h3>
              </div>
              <div className="bv-table-wrap" tabIndex={0} role="region" aria-label="Today’s work orders, scrolls sideways">
                <table className="bv-table">
                  <thead>
                    <tr>
                      <th scope="col">Order</th>
                      <th scope="col">Vehicle / customer</th>
                      <th scope="col">Service</th>
                      <th scope="col">Appointment</th>
                      <th scope="col">Bay</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="bv-money">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {todays.map((job) => (
                      <tr key={job.id}>
                        <td className="bv-accent">
                          <strong>{job.id}</strong>
                        </td>
                        <td>
                          <strong>{job.vehicle}</strong>
                          <span className="bv-sub">{job.customer}</span>
                        </td>
                        <td>{job.service}</td>
                        <td>{timeLabel(job.start ?? 0)}</td>
                        <td>{demoBays.find((bay) => bay.id === job.bay)?.name}</td>
                        <td>
                          <span className={pillClass(job.status)}>{job.status}</span>
                        </td>
                        <td className="bv-money">{money(job.price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            <p className="bv-note">
              Interactive demonstration based on the original prototype. Bayvelto is a concept project; all names, vehicles and amounts are fictional demo data, not business results.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
