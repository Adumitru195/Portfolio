import type { BayCaseStudy, BayFigure } from '@/types/bayvelto'

const base = import.meta.env.BASE_URL + 'projects/bayvelto'

// Every interface image is a 2x capture of the working V1.1 prototype
// (UX Projects/Bayvelto/04 - UI Screenshots/V1.1 captures 2026-12-08), only
// resized and converted by scripts/bayvelto-case-study-assets.py. Desktop
// captures are 1440 x 900 CSS px, the tablet 768 x 1024, phones 390 x 844.
// The prototype's clock was fixed to Mon 7 Dec 2026 for the captures; all
// people, vehicles, orders and amounts are fictional demo records.
function desktop(name: string, label: string, alt: string): BayFigure {
  return {
    image: { src: `${base}/case-study/${name}.webp`, small: `${base}/case-study/${name}-800.webp`, alt, width: 2000, height: 1250 },
    label,
    chrome: true,
  }
}

function phone(name: string, label: string, alt: string): BayFigure {
  return { image: { src: `${base}/case-study/${name}.webp`, alt, width: 640, height: 1385 }, label, portrait: true }
}

export const bayvelto: BayCaseStudy = {
  opening: {
    eyebrow: 'Independent product concept · Automotive SaaS',
    title: 'Bayvelto',
    subtitle: 'Automotive operations, connected.',
    lede:
      'Bayvelto is a product concept for detailing, ceramic coating and paint protection film shops. It brings scheduling, customer and vehicle records, inspections, work orders and invoicing into one connected service journey, designed in Figma and built as a working responsive prototype.',
    meta: [
      { label: 'Project type', value: 'Independent SaaS product concept' },
      { label: 'My role', value: 'UX/UI Design · Frontend Development · Interactive Prototyping' },
      { label: 'Tools', value: 'Figma · HTML, CSS and JavaScript · automated Chromium tests · AI-assisted design and development' },
      { label: 'Deliverables', value: 'Figma project (research, flows, brand, design system), working responsive prototype, walkthrough' },
      { label: 'Industry', value: 'Automotive services' },
      { label: 'Year', value: '2026 · nine releases, V0.1 to V1.1' },
    ],
    hero: desktop(
      'd-01-overview-dark',
      'Owner Overview, dark theme, 1440 px',
      'Bayvelto owner Overview in the dark theme: four summary cards (5 bookings today, 2 active work orders, $150 monthly revenue, $2,400 outstanding), bay capacity bars for three bays, a Needs attention list, and today’s work orders.',
    ),
    contentsLabel: 'In this case study',
    note:
      'Fictional records and simulated payments throughout: no production backend, authentication or real customer data, and no client, launch or participant testing is claimed. Interface images are captured from the working V1.1 prototype. Supporting illustrations and development were AI-assisted.',
  },

  introduction: {
    id: 'introduction',
    index: '01',
    label: 'Introduction',
    title: 'Business software has to coordinate real work.',
    standfirst: 'A different design challenge: an interface judged by whether people can plan, do and bill the work, not by how polished it looks.',
    body: [
      'A small shop has to keep track of the vehicle, the work being done, bay availability, staff assignments and payment.',
      'Bayvelto explores what it looks like when those facts share one record, so that a booking, an inspection, a work order and an invoice are views of the same job.',
    ],
    video: {
      mp4: `${base}/walkthrough.mp4`,
      poster: {
        src: `${base}/walkthrough-poster.webp`,
        alt: 'Walkthrough poster: the Bayvelto V1.1 owner workspace.',
        width: 1920,
        height: 1080,
      },
      label: 'Bayvelto V1.1 walkthrough',
      duration: 39,
      caption: 'Screen recording of the working V1.1 prototype · 39 seconds · no audio',
      description:
        'The recording follows the fictional work order WO-1052 for a 2023 Volkswagen Golf R. It starts at the service estimate and moves through scheduling, then vehicle intake, where a damage record is added on the vehicle diagram. The job continues to ready for pickup, and the recording ends on the linked customer profile.',
    },
    descriptionSummary: 'Read what the walkthrough shows',
  },

  challenge: {
    id: 'challenge',
    index: '02',
    label: 'The challenge',
    title: 'Two people, one job, different questions.',
    standfirst: 'How might an owner see what needs attention, while a technician gets a clear path from vehicle intake to quality review?',
    users: [
      {
        name: 'Owner or service advisor',
        needs: 'Plans and bills the work: which bays are free, which estimates are waiting, what is ready for pickup and what is still unpaid.',
      },
      {
        name: 'Technician',
        needs: 'Does the work: a short list of assigned jobs, the intake checklist, the service and quality tasks, and nothing else in the way.',
      },
    ],
    question:
      'I designed for these two proposed users and gave each a workspace of their own, connected by the same work order.',
    caveat: 'This framing is a hypothesis. It hasn’t been validated with shop owners, advisors or technicians.',
    figure: desktop(
      'd-07-work-orders',
      'Owner: work orders, 1440 px',
      'Work orders screen for the owner: counts for scheduled, in progress, ready and quality review, and an order directory with search, status filter, vehicle, service, appointment, bay, status and amount for six fictional orders.',
    ),
    phone: phone(
      'm-03-technician-jobs',
      'Technician: My jobs, 390 px',
      'Technician My jobs screen on a phone, dark theme: one assigned job, a 2024 Porsche 911 GT3 in progress, Mon Dec 7, 9:00 AM to 3:00 PM, WO-1048, ceramic coating in Bay 02, with an Open WO-1048 button.',
    ),
  },

  research: {
    id: 'research',
    index: '03',
    label: 'Research',
    title: 'Scope from what the market already offers.',
    standfirst: 'A desk review of advertised capabilities, used to decide what belonged in a first connected journey.',
    method: [
      'I reviewed the public feature pages of four products used by automotive and field-service businesses, noting the capabilities each one advertises and how they group them.',
      'This set scope. It isn’t a comparative usability study: I didn’t test these products, and I didn’t interview shop staff.',
    ],
    sources: [
      { name: 'Urable', page: 'Line-item scheduling', href: 'https://urable.com/line-item-scheduling/' },
      { name: 'OrbisX', page: 'Features', href: 'https://orbisx.com/features/' },
      { name: 'Mobile Tech RX', page: 'Detailing', href: 'https://www.mobiletechrx.com/detailing/' },
      { name: 'Jobber', page: 'Features', href: 'https://www.getjobber.com/features/' },
    ],
    findings: [
      {
        title: 'Resource-aware scheduling',
        body: 'Bookings depend on more than a time slot: the bay, the technician and the length of the service all limit what can be scheduled.',
      },
      {
        title: 'Connected customer and vehicle records',
        body: 'Customers, their vehicles and their service history are presented as linked records rather than separate lists.',
      },
      {
        title: 'Structured vehicle intake',
        body: 'Condition is recorded at check-in, before work starts, so existing damage is documented.',
      },
      {
        title: 'A general service workflow',
        body: 'Estimates, scheduling, jobs and invoices follow one another as stages of the same piece of work.',
      },
    ],
    outOfScope: ['Authentication and user accounts', 'Third-party integrations', 'Live customer messaging', 'Inventory', 'Real payments'],
    limits: 'Findings describe advertised feature categories, not how well any product works or what shops need.',
  },

  architecture: {
    id: 'architecture',
    index: '04',
    label: 'UX architecture',
    title: 'One job, seven stages, a few firm rules.',
    standfirst: 'The workspace is grouped by what people are doing, and the service journey can’t skip a step that matters.',
    groups: [
      { name: 'Operations', items: ['Overview', 'Calendar', 'Work orders'] },
      { name: 'Records', items: ['Customers', 'Vehicles'] },
      { name: 'Billing', items: ['Estimates', 'Invoices'] },
      { name: 'Management', items: ['Services', 'Reports', 'Settings'] },
    ],
    workflow: [
      {
        name: 'Estimate approved',
        purpose: 'The job starts as an estimate: a vehicle, the services and a total. Approval turns it into a work order that can be booked.',
        rule: 'An estimate that hasn’t been approved can’t be booked.',
        look: 'The work orders directory lists each job with its vehicle, service, bay, status and amount.',
        figure: desktop(
          'd-07-work-orders',
          'Work orders directory',
          'Work orders screen for the owner: counts for scheduled, in progress, ready and quality review, and an order directory with search, status filter, vehicle, service, appointment, bay, status and amount for six fictional orders.',
        ),
      },
      {
        name: 'Scheduled',
        purpose: 'The owner places the job on a bay and technician in a time slot that fits the service duration.',
        rule: 'A booking that clashes with a bay or technician can’t be confirmed until it is moved.',
        look: 'The day view shows each bay with its technician and booked half-hour rows.',
        figure: desktop(
          'd-03-calendar-day',
          'Calendar, day view',
          'Calendar day view: a service bay schedule with columns for Bay 01 Detailing, Bay 02 Ceramic coating and Bay 03 Paint protection film, each showing its technician and bookings in half-hour rows from 8:00 AM, with status labels, a technician filter and Day and Week views.',
        ),
      },
      {
        name: 'Checked in',
        purpose: 'When the vehicle arrives, its condition is recorded on a diagram before any work starts, so existing damage is documented.',
        rule: 'An incomplete intake checklist blocks the move to the next stage. Once confirmed, intake is read-only.',
        look: 'The intake checklist, notes and a top-view vehicle diagram with an Add damage button.',
        figure: desktop(
          'd-08-vehicle-check-in',
          'Vehicle check-in',
          'Vehicle check-in for WO-1052, step 3 of a seven-step progress bar: an intake checklist, a notes field and a vehicle condition inspection with a generic top-view vehicle diagram and an Add damage button, beside a job summary.',
        ),
      },
      {
        name: 'In service',
        purpose: 'The technician works from a short task list on a phone and the job’s history records each change.',
        rule: 'An incomplete service checklist blocks the move to quality review.',
        look: 'The phone shows the read-only inspection, then the activity history of status changes and completed tasks.',
        figure: phone(
          'm-04-service-progress',
          'Technician: service progress',
          'Work order on a phone during service: the read-only inspection with no damage records and a note that this does not certify a damage-free vehicle, then an activity history of status changes and completed checklist items by Maya Chen, and a success message that the work order is in progress.',
        ),
      },
      {
        name: 'Quality review',
        purpose: 'A review step checks the finished work before the job moves to ready for pickup.',
        rule: 'Checklists gate the next stage, and a rework path reopens the final service task instead of rewriting history.',
        look: 'Quality review has no screen of its own: it is a stage of the work order, and the work orders screen counts the jobs in it.',
        figure: desktop(
          'd-07-work-orders',
          'Related screen: work orders',
          'Work orders screen for the owner: counts for scheduled, in progress, ready and quality review, and an order directory with search, status filter, vehicle, service, bay, status and amount for six fictional orders.',
        ),
      },
      {
        name: 'Invoiced',
        purpose: 'The invoice is built from the same job record, so the amount is never typed twice.',
        rule: 'Totals are derived from the shared records, not stored separately.',
        look: 'The invoice summary, payment status and the simulation notice.',
        figure: desktop(
          'd-14-invoice',
          'Invoice',
          'Invoice INV-1050 for front-end PPF on a 2025 Audi RS6: a $2,400 invoice summary, unpaid payment status, a Mark paid (demo) button and a Simulation only notice saying no tax calculation, payment provider or real payment information is connected.',
        ),
      },
      {
        name: 'Paid and completed',
        purpose: 'Payment closes the job and it joins the customer’s and vehicle’s history. Payment is simulated in this prototype.',
        rule: 'Customer and vehicle profiles calculate appointments, invoices, balances and service history from the shared records.',
        look: 'The customer profile shows linked vehicles, invoices and payments.',
        figure: desktop(
          'd-12-customer-profile',
          'Customer profile',
          'Customer profile for Alex Morgan, marked as a fictional record: the same derived totals, active work and estimates, linked vehicles, contact details and invoices and payments.',
        ),
      },
    ],    guardrails: [
      { title: 'No booking without approval', body: 'An estimate that hasn’t been approved can’t be booked.' },
      { title: 'Conflicts block confirmation', body: 'A booking that clashes with a bay or technician can’t be confirmed until it is moved.' },
      { title: 'Checklists gate the next stage', body: 'An incomplete intake or service checklist blocks the move to the next stage.' },
    ],
    phone: phone(
      'm-02-menu',
      'Navigation drawer, 390 px',
      'Bayvelto navigation drawer on a phone: Workspace group with Overview, Calendar, Work orders, Customers, Vehicles, Estimates and Invoices; Management group with Services, Reports and Settings; the signed-in owner James Miller and a Technician workspace switch.',
    ),
  },

  brand: {
    id: 'brand',
    index: '05',
    label: 'Brand identity and design system',
    title: 'Precise, calm and quick to read.',
    standfirst: 'An identity for a working tool: dark enough to feel premium, plain enough to stay out of the way of the data.',
    body:
      'The identity pairs midnight navy with electric blue, supported by cool slate, soft silver and white. A slanted B symbol suggests motion without leaning on automotive clichés. Shared semantic colours separate actions, focus, status, warnings and errors in both the light and dark themes.',
    palette: [
      { name: 'Midnight navy', hex: '#0B1B3B', role: 'Brand ground, dark theme surfaces, text on light', contrast: 'White text 17.0:1' },
      { name: 'Electric blue', hex: '#2563FF', role: 'Primary actions, focus and selection', contrast: 'White button text 4.88:1' },
      { name: 'Cool slate', hex: '#475569', role: 'Secondary text and icons', contrast: '7.6:1 on white' },
      { name: 'Soft silver', hex: '#E5E7EB', role: 'Borders, dividers, quiet surfaces', contrast: 'Navy text 13.7:1' },
      { name: 'White', hex: '#FFFFFF', role: 'Light theme surfaces', contrast: 'Navy text 17.0:1' },
    ],
    type: [
      { name: 'Sora', role: 'Display: wordmark, headings and key figures', sample: 'Bay 02 is free at 8:00' },
      { name: 'Inter', role: 'Interface: tables, forms, labels and body text', sample: 'WO-1052 · 2023 Volkswagen Golf R · 6 hours · $980' },
    ],
    tokensNote:
      'Sora is the approved display face in Figma. The standalone prototype uses Inter when it is installed and falls back to system fonts, so it has no font downloads.',
    board: {
      image: {
        src: `${base}/case-study/brand-system.webp`,
        alt: 'Bayvelto brand identity and design system board: the slanted B logo in primary light, reverse dark and monochrome versions; the five-colour palette with hex values; Sora Bold and Inter Regular; Scheduled, In progress, Ready and Needs approval status badges; and three design principles: clear, precise and connected.',
        width: 1920,
        height: 1080,
      },
      label: 'Brand identity and design system board',
    },
  },

  dashboard: {
    id: 'dashboard',
    index: 'Live',
    label: 'Live dashboard',
    title: 'The Overview, running on demo data.',
    standfirst: 'The Overview’s cards, capacity bars and rules from the V1.1 prototype, so you can switch theme and look inside the schedule.',
    note: 'Interactive demonstration based on the original prototype. Bayvelto is a concept project: it is not the production app, and every name, vehicle and figure is fictional demo data.',
  },

  experience: {
    id: 'experience',
    index: '06',
    label: 'Product experience',
    title: 'Schedule work with guardrails.',
    standfirst: 'A time-based resource schedule that checks a booking before it is confirmed, and offers a way forward when it can’t be.',
    lead: desktop(
      'd-03-calendar-day',
      'Calendar, day view, 1440 px',
      'Calendar day view: a service bay schedule with columns for Bay 01 Detailing, Bay 02 Ceramic coating and Bay 03 Paint protection film, each showing its technician and bookings in half-hour rows from 8:00 AM, with status labels, a technician filter and Day and Week views.',
    ),
    notes: [
      {
        title: 'Checked against real limits',
        body: 'A proposed booking is checked for bay and technician conflicts, business hours, the service’s duration and the half-hour grid.',
      },
      {
        title: 'A suggested alternative',
        body: 'When a slot is blocked, the app names the conflict and suggests the next available slot instead of leaving the owner to search.',
      },
      {
        title: 'Drag, or don’t',
        body: 'Owners can drag a scheduled appointment to propose a move, or use a Reschedule action that works on touch screens and with a keyboard.',
      },
    ],
    sequence: {
      label: 'Booking conflict, resolved',
      caption: 'Bay 02 is taken on Monday, so the booking can’t be confirmed. One action applies the suggested slot on Tuesday, and Confirm becomes available.',
      before: desktop(
        'd-05-booking-conflict',
        'Conflict found',
        'Schedule booking dialog for WO-1052 on 12/07/2026 at 9:00 AM in Bay 02 with Maya Chen. A Booking conflict notice says WO-1048 reserves Bay 02 from 9:00 AM to 3:00 PM and suggests Tue, Dec 8, 8:00 AM to 2:00 PM, with a Use suggested slot button. Confirm booking is disabled.',
      ),
      after: desktop(
        'd-06-conflict-resolved',
        'Suggested slot applied',
        'The same dialog after applying the suggestion: date 12/08/2026 at 8:00 AM, and an Available notice says Tue, Dec 8, 8:00 AM to 2:00 PM, bay and technician are free. Confirm booking is enabled.',
      ),
    },
    tryIt: {
      label: 'Try the conflict check',
      title: 'Book WO-1052 and see what blocks it.',
      body: 'This applies the prototype’s booking rules to the same fictional records. Change the date, time, bay or technician. When the slot clashes, the check names the job in the way and offers the next free slot.',
      notice: 'Interactive demonstration based on the original prototype. Bayvelto is a concept project with fictional data. Nothing is saved, and this is not the production app.',
    },
  },

  records: {
    id: 'records',
    index: '07',
    label: 'Connected records',
    title: 'From intake to completed history.',
    standfirst: 'Every screen reads from the same job, so profiles, balances and history never need to be typed twice.',
    lead: desktop(
      'd-08-vehicle-check-in',
      'Vehicle check-in, 1440 px',
      'Vehicle check-in for WO-1052, step 3 of a seven-step progress bar: an intake checklist, a notes field and a vehicle condition inspection with a generic top-view vehicle diagram and an Add damage button, beside a job summary. A success message says the booking was confirmed with no resource conflicts.',
    ),
    notes: [
      {
        title: 'A diagram for condition',
        body: 'A generic top-view vehicle diagram has ten selectable areas. Damage records capture type, severity and notes. Photo uploads aren’t implemented.',
      },
      {
        title: 'Intake can’t be quietly edited',
        body: 'Once intake is confirmed it becomes read-only, and a rework path reopens the final service task instead of rewriting history.',
      },
      {
        title: 'Totals are derived, not stored twice',
        body: 'Customer and vehicle profiles calculate appointments, invoices, balances and service history from the shared records.',
      },
    ],
    phones: [
      phone(
        'm-03-technician-jobs',
        'Technician jobs',
        'Technician My jobs screen on a phone, dark theme, with one assigned job in progress and an Open WO-1048 button.',
      ),
      phone(
        'm-04-service-progress',
        'Service progress',
        'Work order on a phone during service: the read-only inspection with no damage records and a note that this does not certify a damage-free vehicle, then an activity history of status changes and completed checklist items by Maya Chen, and a success message that the work order is in progress.',
      ),
    ],
    supporting: [
      desktop(
        'd-11-vehicle-record',
        'Vehicle record',
        'Vehicle record for a 2024 Porsche 911 GT3: lifetime paid, outstanding balance, completed services and upcoming appointments, then active work, inspection history with one damage record, vehicle details and the linked customer.',
      ),
      desktop(
        'd-12-customer-profile',
        'Customer profile',
        'Customer profile for Alex Morgan, marked as a fictional record: the same derived totals, active work and estimates, linked vehicles, contact details and invoices and payments.',
      ),
      desktop(
        'd-14-invoice',
        'Invoice with simulated payment',
        'Invoice INV-1050 for front-end PPF on a 2025 Audi RS6: a $2,400 invoice summary, unpaid payment status, a Mark paid (demo) button and a Simulation only notice saying no tax calculation, payment provider or real payment information is connected.',
      ),
    ],
  },

  responsive: {
    id: 'responsive',
    index: '08',
    label: 'Designed for every screen',
    title: 'Dense where there is room, focused where there isn’t.',
    standfirst: 'The owner’s desk and the technician’s phone need different layouts of the same information.',
    desktop: desktop(
      'd-02-overview-light',
      'Overview, light theme, 1440 px',
      'Bayvelto owner Overview in the light theme, with the same summary cards, bay capacity and work orders as the dark theme.',
    ),
    tablet: {
      image: {
        src: `${base}/case-study/t-01-overview-tablet.webp`,
        alt: 'Owner Overview on a 768 px tablet, dark theme: a menu button replaces the sidebar, summary cards sit in two columns, and bay capacity and Needs attention stack below.',
        width: 1100,
        height: 1467,
      },
      label: 'Overview, 768 px',
      portrait: true,
    },
    phones: [
      phone(
        'm-06-technician-jobs-light',
        'Technician, light theme',
        'Technician My jobs screen on a phone in the light theme, with a theme toggle and Owner workspace switch at the top.',
      ),
      phone(
        'm-02-menu',
        'Navigation drawer',
        'Bayvelto navigation drawer open on a phone, over the dimmed Overview.',
      ),
    ],
    notes: [
      { title: 'Stack, don’t shrink', body: 'Larger screens keep dense operational views. Smaller screens use stacked panels, a navigation drawer and focused tasks.' },
      { title: 'Feedback you can act on', body: 'Dismissible messages, clear confirmations and field-specific errors, with keyboard focus returned to where it was.' },
      { title: 'Two themes, one system', body: 'Light and dark themes share semantic colour roles, and motion respects the system reduced-motion setting.' },
    ],
    reviewNote:
      'A V0.7 review against selected WCAG 2.2 criteria improved input boundaries, link targets, semantic state and accessible chart values. It was an expert and automated review, not participant research or certification.',
  },

  verification: {
    id: 'verification',
    index: '09',
    label: 'Iteration and verification',
    title: 'Nine releases, each one re-tested.',
    standfirst: 'Every release kept an automated Chromium test suite, so a new feature couldn’t quietly break an old one.',
    releases: [
      { version: 'V0.1', change: 'The core transaction' },
      { version: 'V0.2', change: 'Light and dark themes, responsive layouts' },
      { version: 'V0.3', change: 'Duration-based scheduling and conflict validation' },
      { version: 'V0.4', change: 'Diagram-based intake and work-order history' },
      { version: 'V0.5', change: 'Linked customer and vehicle profiles' },
      { version: 'V0.6', change: 'Refined feedback and focus handling' },
      { version: 'V0.7', change: 'Selected usability and accessibility fixes' },
      { version: 'V1.0', change: 'Portfolio release' },
      { version: 'V1.1', change: 'The approved brand identity' },
    ],
    checks: [
      { label: 'Automated test groups', result: '79 of 79 passed (74 regression, 5 brand)' },
      { label: 'Layout sweep', result: '136 combinations: 17 views × 2 themes × 4 widths (320, 390, 834, 1440 px)' },
      { label: 'Primary button contrast', result: '4.88:1, white on electric blue' },
      { label: 'Stored demo data', result: 'Persists across a browser restart in Chromium' },
    ],
    checksDate: 'Re-run on 8 December 2026',
    notDone: ['Usability testing with shop owners, advisors or technicians', 'Real phones and tablets', 'Safari and Firefox', 'Screen readers'],
    caveat:
      'These are automated technical checks. They aren’t usability testing, and they don’t certify accessibility compliance.',
  },

  demo: {
    id: 'demo',
    label: 'Interactive prototype',
    title: 'Try Bayvelto V1.1.',
    body:
      'This is the same working prototype the screens above were captured from. Book a job, resolve a conflict, check a vehicle in or switch to the technician workspace.',
    src: `${base}/demo/index.html`,
    frameTitle: 'Bayvelto V1.1 interactive prototype',
    preview: {
      src: `${base}/case-study/d-01-overview-dark-800.webp`,
      alt: '',
      width: 800,
      height: 500,
    },
    notices: [
      'Every customer, vehicle and order is fictional. Please don’t enter real personal details.',
      'Payments are simulated: there is no payment provider, and nothing is charged or sent.',
      'In this page the demo runs in a sandbox with no access to the portfolio’s storage, so your changes last until you reload it. In its own tab it saves to this browser only, and Settings can reset it.',
    ],
    loadLabel: 'Load the interactive prototype',
    openLabel: 'Open in a new tab',
    resetLabel: 'Restart the demo',
  },

  reflection: {
    id: 'reflection',
    index: '10',
    label: 'Reflection and next steps',
    title: 'What working software taught me.',
    standfirst: 'Making the interactions work exposed details that static screens hide.',
    learned:
      'In business software, explicit states, connected data and recovery paths matter most. A screen can look finished long before it knows what happens when a bay is double-booked.',
    limitations: [
      'No research with shop staff: the two users and their needs are a hypothesis.',
      'No production backend, authentication or integrations; data lives in the browser.',
      'Fictional records and simulated payments only.',
      'Photo uploads for damage records aren’t implemented.',
      'Bayvelto is a working concept name, not a cleared trademark.',
    ],
    next: [
      'Interview owners, service advisors and technicians.',
      'Observe their booking and handoff routines in a working shop.',
      'Test conflict recovery, intake and service completion with them.',
      'Track task completion, time, errors and confidence before claiming any improvement.',
    ],
    credit:
      'Independent product concept developed under my product direction, with AI-assisted UX/UI design, front-end implementation and technical testing.',
    contactLabel: 'Start a project',
  },
}
