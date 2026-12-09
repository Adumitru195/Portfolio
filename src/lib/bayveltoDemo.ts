// Bayvelto V1.1 demo data and rules, ported from the prototype's own source
// (public/projects/bayvelto/demo/index.html: seed(), conflict(), suggest(),
// overview()) so the interactive pieces of the case study read the same
// fictional records and apply the same checks. Amounts are cents, times are
// minutes from midnight, and "today" is the prototype's fixed demo date.
// Everything here is fictional demo data: nothing is a business result.

export type BayId = 'B1' | 'B2' | 'B3'

export type JobStatus = 'Draft' | 'Approved' | 'Scheduled' | 'Arrived' | 'In progress' | 'Quality review' | 'Ready' | 'Closed' | 'Cancelled'

export interface DemoBay {
  id: BayId
  name: string
  type: string
  staff: string
}

export interface DemoJob {
  id: string
  vehicle: string
  customer: string
  service: string
  price: number
  duration: number
  date: string | null
  start: number | null
  bay: BayId | null
  staff: string
  status: JobStatus
  approved: boolean
  /** Invoice state, or null when the job has not been invoiced. */
  invoice: { id: string; paid: boolean; issued: string } | null
}

export const DEMO_TODAY = '2026-12-07'
export const SHOP_OPEN = 480
export const SHOP_CLOSE = 1080
export const SHOP_DAY_MINUTES = SHOP_CLOSE - SHOP_OPEN
export const GRID_MINUTES = 30

export const demoBays: DemoBay[] = [
  { id: 'B1', name: 'Bay 01', type: 'Detailing', staff: 'Leo Park' },
  { id: 'B2', name: 'Bay 02', type: 'Ceramic coating', staff: 'Maya Chen' },
  { id: 'B3', name: 'Bay 03', type: 'Paint protection film', staff: 'Noah Brooks' },
]

export const demoStaff = demoBays.map((bay) => bay.staff)

function job(
  id: string,
  vehicle: string,
  customer: string,
  service: string,
  price: number,
  duration: number,
  date: string | null,
  start: number | null,
  bay: BayId | null,
  status: JobStatus,
  paid = false,
): DemoJob {
  const staff = demoBays.find((candidate) => candidate.id === bay)?.staff ?? ''
  return {
    id,
    vehicle,
    customer,
    service,
    price,
    duration,
    date,
    start,
    bay,
    staff,
    status,
    approved: status !== 'Draft',
    invoice: paid || status === 'Ready' ? { id: `INV-${id.split('-')[1]}`, paid, issued: date ?? DEMO_TODAY } : null,
  }
}

// The prototype's seven seeded work orders. WO-1048 books Bay 02 for the
// ceramic coating; WO-1052 is the estimate still waiting for approval and a slot.
export const demoJobs: DemoJob[] = [
  job('WO-1048', '2024 Porsche 911 GT3', 'Alex Morgan', 'Ceramic coating', 125000, 360, DEMO_TODAY, 540, 'B2', 'In progress'),
  job('WO-1049', '2023 BMW M4', 'Avery Wilson', 'Full detail', 35000, 120, DEMO_TODAY, 630, 'B1', 'Scheduled'),
  job('WO-1050', '2025 Audi RS6', 'Sam Rivera', 'Front-end PPF', 240000, 240, DEMO_TODAY, 480, 'B3', 'Ready'),
  job('WO-1051', '2022 Mercedes-Benz C63', 'Taylor Brooks', 'Interior detail', 28000, 120, DEMO_TODAY, 780, 'B1', 'Scheduled'),
  job('WO-1047', '2024 Lexus RX', 'Casey Chen', 'Maintenance detail', 15000, 120, DEMO_TODAY, 480, 'B1', 'Closed', true),
  job('WO-0962', '2024 Porsche 911 GT3', 'Alex Morgan', 'Maintenance detail', 15000, 120, '2026-11-12', 540, 'B1', 'Closed', true),
  job('WO-1052', '2023 Volkswagen Golf R', 'Jordan Lee', 'Ceramic coating package', 98000, 360, null, null, null, 'Draft'),
]

// WO-1052 ships as a draft estimate in the prototype (so the Overview counts it
// as awaiting approval). The booking walkthrough starts after approval, so the
// scheduling demo uses an approved copy of that same job.
export const demoBookingJob: DemoJob = { ...demoJobs[demoJobs.length - 1], status: 'Approved', approved: true }

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

// --- Formatting (same output as the prototype's helpers) ---

export function money(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100)
}

export function timeLabel(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}

export function dateLabel(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export function addDays(date: string, days: number): string {
  const next = new Date(`${date}T12:00:00Z`)
  next.setUTCDate(next.getUTCDate() + days)
  return next.toISOString().slice(0, 10)
}

export function bayName(id: BayId | null): string {
  return demoBays.find((bay) => bay.id === id)?.name ?? 'Unassigned'
}

// --- Scheduling rules (the prototype's conflict() and suggest()) ---

const isActiveSchedule = (candidate: DemoJob) =>
  candidate.date !== null && candidate.status !== 'Cancelled' && candidate.status !== 'Draft' && candidate.status !== 'Approved'

export interface Proposal {
  date: string
  start: number
  bay: BayId
  staff: string
}

export type ConflictKind = 'hours' | 'grid' | 'bay' | 'technician'

export interface ConflictResult {
  kind: ConflictKind
  /** The message the prototype shows for this conflict. */
  message: string
  /** The booked job in the way, for bay and technician conflicts. */
  blockedBy?: DemoJob
}

/** Returns why a proposal can't be confirmed, or null when it is free. */
export function findConflict(subject: DemoJob, proposal: Proposal, jobs: DemoJob[] = demoJobs): ConflictResult | null {
  const { date, start, bay, staff } = proposal
  if (!date || !Number.isFinite(start) || start < SHOP_OPEN || start + subject.duration > SHOP_CLOSE) {
    return { kind: 'hours', message: 'Choose a time within shop hours (8 AM–6 PM) with enough time for the full service.' }
  }
  if (start % GRID_MINUTES !== 0) {
    return { kind: 'grid', message: 'Choose a start time on the 30-minute scheduling grid.' }
  }
  const other = jobs.find(
    (candidate) =>
      candidate.id !== subject.id &&
      isActiveSchedule(candidate) &&
      candidate.date === date &&
      (candidate.bay === bay || candidate.staff === staff) &&
      candidate.start !== null &&
      start < candidate.start + candidate.duration &&
      start + subject.duration > candidate.start,
  )
  if (!other || other.start === null) return null
  const bayClash = other.bay === bay
  return {
    kind: bayClash ? 'bay' : 'technician',
    message: `${other.id} · ${other.vehicle} reserves ${bayClash ? bayName(bay) : staff} from ${timeLabel(other.start)} to ${timeLabel(other.start + other.duration)}.`,
    blockedBy: other,
  }
}

/** The first free slot on or after the proposal, searching up to 14 days, as the prototype does. */
export function suggestSlot(subject: DemoJob, proposal: Proposal, jobs: DemoJob[] = demoJobs): Proposal | null {
  for (let offset = 0; offset < 14; offset += 1) {
    const date = addDays(proposal.date, offset)
    for (let start = offset ? SHOP_OPEN : Math.max(SHOP_OPEN, Math.ceil(proposal.start / GRID_MINUTES) * GRID_MINUTES); start + subject.duration <= SHOP_CLOSE; start += GRID_MINUTES) {
      const candidate = { ...proposal, date, start }
      if (!findConflict(subject, candidate, jobs)) return candidate
    }
  }
  return null
}

// --- Overview calculations (the prototype's overview()) ---

export interface BayLoad {
  bay: DemoBay
  minutes: number
  percent: number
  hours: number
}

export interface Overview {
  todaysBookings: number
  awaitingArrival: number
  activeOrders: number
  readyForPickup: number
  monthRevenue: number
  outstanding: number
  unpaidInvoices: number
  estimatesAwaiting: number
  capacity: BayLoad[]
}

export function dayJobs(date: string, jobs: DemoJob[] = demoJobs): DemoJob[] {
  return jobs.filter((candidate) => isActiveSchedule(candidate) && candidate.date === date).sort((a, b) => (a.start ?? 0) - (b.start ?? 0))
}

export function computeOverview(jobs: DemoJob[] = demoJobs, today = DEMO_TODAY): Overview {
  const todays = dayJobs(today, jobs)
  const active = jobs.filter((candidate) => ['Arrived', 'In progress', 'Quality review', 'Ready'].includes(candidate.status))
  const unpaid = jobs.filter((candidate) => candidate.invoice && !candidate.invoice.paid)
  const month = today.slice(0, 7)
  return {
    todaysBookings: todays.length,
    awaitingArrival: todays.filter((candidate) => candidate.status === 'Scheduled').length,
    activeOrders: active.length,
    readyForPickup: active.filter((candidate) => candidate.status === 'Ready').length,
    monthRevenue: sum(jobs.filter((candidate) => candidate.invoice?.paid && candidate.invoice.issued.startsWith(month)).map((candidate) => candidate.price)),
    outstanding: sum(unpaid.map((candidate) => candidate.price)),
    unpaidInvoices: unpaid.length,
    estimatesAwaiting: jobs.filter((candidate) => candidate.status === 'Draft').length,
    capacity: demoBays.map((bay) => {
      const minutes = sum(todays.filter((candidate) => candidate.bay === bay.id).map((candidate) => candidate.duration))
      return { bay, minutes, percent: Math.min(100, Math.round((minutes / SHOP_DAY_MINUTES) * 100)), hours: minutes / 60 }
    }),
  }
}

// --- Hourly schedule chart: booked bay hours per hour of the shop day ---

export interface HourSlot {
  /** Minutes from midnight at the start of the hour. */
  hour: number
  label: string
  /** Booked minutes (0–60) per bay, in demoBays order. */
  perBay: number[]
  /** Jobs that overlap this hour. */
  jobs: DemoJob[]
}

export function hourlySchedule(jobs: DemoJob[] = demoJobs, date = DEMO_TODAY): HourSlot[] {
  const todays = dayJobs(date, jobs)
  const slots: HourSlot[] = []
  for (let hour = SHOP_OPEN; hour < SHOP_CLOSE; hour += 60) {
    const overlapping = todays.filter((candidate) => candidate.start !== null && candidate.start < hour + 60 && candidate.start + candidate.duration > hour)
    slots.push({
      hour,
      label: timeLabel(hour),
      perBay: demoBays.map((bay) =>
        sum(
          overlapping
            .filter((candidate) => candidate.bay === bay.id && candidate.start !== null)
            .map((candidate) => Math.min(hour + 60, (candidate.start as number) + candidate.duration) - Math.max(hour, candidate.start as number)),
        ),
      ),
      jobs: overlapping,
    })
  }
  return slots
}
