import CheckoutForm from "@/components/CheckoutForm";

const EMAIL = "hello@aiconsulting.com";
const fitCallHref = `mailto:${EMAIL}?subject=${encodeURIComponent("Request a 20-minute AI consulting fit call")}&body=${encodeURIComponent("Hello,\n\nI would like to request a 20-minute fit call.\n\nName:\nBusiness:\nTime zone:\nPreferred times (please include 2–3 options):\nWorkflow I would like to discuss:\n\nI will avoid sending confidential or sensitive information.\n")}`;

const deliverables = [
  {
    number: "01",
    title: "Workflow map & opportunity brief",
    text: "Document how the work happens today, where handoffs stall, which information is involved, and what a useful improvement would look like.",
  },
  {
    number: "02",
    title: "Three-platform fit plan",
    text: "Select three AI platforms against your workflows, current stack, access needs, and expected software or usage costs; make trade-offs visible before building.",
  },
  {
    number: "03",
    title: "Three to four scoped projects",
    text: "Agree project boundaries, dependencies, owners, acceptance checks, and human review points—then integrate the selected platforms into that work.",
  },
  {
    number: "04",
    title: "Operating guide & team handoff",
    text: "Receive practical run notes, a team walkthrough, known limitations, and recommendations for monitoring and maintaining the delivered workflows.",
  },
];

const steps = [
  {
    number: "01",
    title: "Understand the work",
    text: "We start with your current workflow, constraints, and the tools your team already uses.",
  },
  {
    number: "02",
    title: "Choose the project portfolio",
    text: "Together, we select three to four useful projects and agree what is—and is not—in scope.",
  },
  {
    number: "03",
    title: "Integrate three platforms",
    text: "We connect the selected AI platforms to the agreed projects and make review points clear.",
  },
  {
    number: "04",
    title: "Put your team in control",
    text: "Your team gets a walkthrough and practical documentation, not a mysterious system no one knows how to run.",
  },
];

const useCases = [
  {
    number: "01 / CUSTOMER OPERATIONS",
    title: "Support answers with a human check",
    flow: "Approved knowledge → draft response → staff review",
    text: "Help a team find relevant guidance and prepare a consistent first draft, while the person handling the request keeps the final say.",
  },
  {
    number: "02 / SALES WORKFLOWS",
    title: "Meeting notes into useful follow-up",
    flow: "Notes → structured summary → next-step draft → owner approval",
    text: "Turn scattered call notes into a reviewable summary and proposed follow-up, with an owner checking details before anything is sent or recorded.",
  },
  {
    number: "03 / INTERNAL KNOWLEDGE",
    title: "Answers grounded in approved documents",
    flow: "Team question → source lookup → cited answer → escalation if unclear",
    text: "Make recurring process questions easier to handle by pointing people back to approved material and routing uncertainty to the right person.",
  },
];

const samplePhases = [
  {
    number: "01 / DISCOVER",
    title: "Map one real workflow",
    output: "Workflow map + constraints",
    text: "Review the current steps, systems, owners, data access, and where a person must stay in control.",
  },
  {
    number: "02 / SCOPE",
    title: "Choose the project portfolio",
    output: "3 platforms + 3–4 scoped projects",
    text: "Agree boundaries, dependencies, expected third-party costs, project owners, and acceptance checks before building.",
  },
  {
    number: "03 / INTEGRATE",
    title: "Build and validate",
    output: "Tested, human-reviewed workflows",
    text: "Integrate the selected platforms into the agreed projects, test representative scenarios, and refine with your team.",
  },
  {
    number: "04 / HAND OFF",
    title: "Train the team and operate",
    output: "Run notes + monthly support",
    text: "Walk through the system, document known limits, then provide monitoring, maintenance, and optimization from day 30.",
  },
];

const sampleProjects = [
  {
    number: "01",
    title: "Customer support draft helper",
    flow: "Approved knowledge → source-linked draft → staff approval",
  },
  {
    number: "02",
    title: "Sales meeting follow-up",
    flow: "Meeting notes → structured summary → owner-reviewed follow-up",
  },
  {
    number: "03",
    title: "Internal process answers",
    flow: "Team question → approved source → cited answer or escalation",
  },
];

const faqs = [
  {
    question: "What does the $8,000 cover?",
    answer:
      "It covers the scoped engagement: assessment of three selected AI platforms, three to four agreed projects, practical integration work, and a team handoff with operating notes. We confirm project scope and dependencies before work begins.",
  },
  {
    question: "Is $8,000 the price for every project?",
    answer:
      "It is the upfront fee for the engagement described here, once the three-platform and three-to-four-project scope is confirmed. Additional work outside that scope is discussed separately before it is agreed.",
  },
  {
    question: "What happens after the upfront payment?",
    answer:
      "A $1,000 monthly subscription for monitoring, maintenance, and optimization begins 30 days after the $8,000 payment and renews monthly until canceled. The recurring charge uses the payment method saved during Stripe Checkout.",
  },
  {
    question: "Do we need to know which AI tool to use?",
    answer:
      "No. We look at your workflow, existing tools, and requirements together before recommending an approach. We will explain the trade-offs so you can make an informed choice.",
  },
  {
    question: "How long does an engagement take?",
    answer:
      "Timing depends on the workflow, access, and any systems involved. We will agree the schedule and dependencies with you after the initial assessment and before implementation starts.",
  },
  {
    question: "Are software subscriptions or usage fees included?",
    answer:
      "Any third-party software or usage costs will be identified and discussed with you before you commit. The $8,000 is the consulting engagement fee, not a promise that outside services have no separate cost.",
  },
  {
    question: "Can you guarantee a particular business result?",
    answer:
      "No. Every workflow is different, so we do not promise a specific return or outcome. The commitment is to a clearly scoped, practical implementation and a handoff your team can understand.",
  },
];

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return diagonal ? (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
      <path d="M4 12 12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
      <path d="M2.5 8h10m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 36 36" fill="none">
        <path d="M18 3.5 31 11v14L18 32.5 5 25V11L18 3.5Z" stroke="currentColor" strokeWidth="1.5" />
        <path d="m11 22 7-12 7 12M14 17.5h8" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="18" cy="27" r="1.5" fill="currentColor" />
      </svg>
    </span>
  );
}

function WorkflowGraphic() {
  return (
    <div className="workflow-graphic" aria-label="Illustration of a business workflow connecting people, tools, and AI">
      <div className="graphic-topline"><span>WORKFLOW / 001</span><span>HUMAN-LED BY DESIGN</span></div>
      <svg className="workflow-lines" viewBox="0 0 620 360" fill="none" aria-hidden="true">
        <path d="M83 177h102c34 0 36-92 74-92h86c39 0 34 92 76 92h116" />
        <path d="M83 177h109c38 0 31 91 71 91h81c42 0 40-91 81-91" />
        <path className="line-faint" d="M337 85v183" />
        <circle cx="185" cy="177" r="4" /><circle cx="337" cy="85" r="4" /><circle cx="337" cy="268" r="4" />
        <circle className="line-end" cx="537" cy="177" r="4" />
      </svg>
      <div className="flow-node node-request"><span className="node-icon">01</span><span className="node-label">REQUEST<br />IN</span></div>
      <div className="flow-node node-human"><span className="node-icon human-icon">◎</span><span className="node-label">HUMAN<br />REVIEW</span></div>
      <div className="flow-node node-ai"><span className="node-icon ai-icon">✳</span><span className="node-label">AI<br />ASSIST</span></div>
      <div className="flow-node node-output"><span className="node-icon output-icon"><Arrow /></span><span className="node-label">WORK<br />MOVES</span></div>
      <div className="graphic-caption"><span>DESIGNED AROUND YOUR PEOPLE</span><span className="caption-index">NOT THE OTHER WAY AROUND <b>↗</b></span></div>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="AI Consulting home">
          <BrandMark />
          <span>AI<span className="brand-light">/</span>CONSULTING</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#approach">Approach</a>
          <a href="#use-cases">Use cases</a>
          <a href="#sample-plan">Sample plan</a>
          <a href="#process">Process</a>
          <a href="#faq">FAQ</a>
        </nav>
        <a className="header-cta" href="#fit-call">Request a fit call <Arrow diagonal /></a>
      </header>

      <section className="hero dark-section" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> PRACTICAL AI, BUILT AROUND YOUR BUSINESS</p>
          <h1>Make AI part of <span>how your business works.</span></h1>
          <p className="hero-description">A focused engagement to put three selected AI platforms to work across three to four agreed projects—with clear review points, practical documentation, and a team handoff.</p>
          <div className="hero-actions">
            <a className="button button-lime" href="#checkout">Review the engagement <Arrow diagonal /></a>
            <a className="text-link light-link" href="#approach">See what’s included <span>↓</span></a>
          </div>
          <div className="hero-proofline"><span className="hero-index">01 / BUSINESS AI INTEGRATION</span><span>THREE PLATFORMS. THREE TO FOUR PROJECTS.</span></div>
        </div>
        <div className="hero-art"><WorkflowGraphic /></div>
        <div className="hero-price"><span className="price-label">THE FOCUSED ENGAGEMENT</span><strong>$8,000</strong><span className="price-note">Then $1,000/month from day 30</span><span className="price-orbit" aria-hidden="true">↗</span></div>
      </section>

      <div className="principle-strip" aria-label="Engagement principles">
        <span>START WITH THE WORK</span><i />
        <span>KEEP PEOPLE IN CONTROL</span><i />
        <span>THREE PLATFORMS / REAL PROJECTS</span><i />
        <span>MAKE THE HANDOFF CLEAR</span>
      </div>

      <section className="offer section-shell" id="approach">
        <div className="section-heading">
          <p className="eyebrow eyebrow-ink"><span className="eyebrow-dot" /> THE ENGAGEMENT</p>
          <h2>Less AI theatre.<br /><span>More useful work.</span></h2>
        </div>
        <div className="offer-intro">
          <p className="section-lede">AI should earn its place in your business. We assess three selected platforms, scope three to four practical projects, and help integrate them into the way your team works.</p>
          <p className="scope-note"><span className="note-mark">↳</span> The platforms and project requirements are agreed with you before work begins; no particular vendor or outcome is assumed.</p>
        </div>
        <div className="deliverable-list">
          {deliverables.map((item) => (
            <article className="deliverable" key={item.number}>
              <span className="item-number">{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <span className="item-plus" aria-hidden="true">+</span>
            </article>
          ))}
        </div>
      </section>

      <section className="use-case-section section-shell" id="use-cases">
        <div className="use-case-heading">
          <div>
            <p className="eyebrow eyebrow-ink"><span className="eyebrow-dot" /> EXAMPLES TO MAKE IT TANGIBLE</p>
            <h2>Start with a<br /><span>real piece of work.</span></h2>
          </div>
          <p>These are illustrative starting points, not promised results or claims about past clients. The right projects depend on your workflows, systems, and constraints.</p>
        </div>
        <div className="use-case-grid">
          {useCases.map((example) => (
            <article className="use-case-card" key={example.number}>
              <span className="use-case-number">{example.number}</span>
              <h3>{example.title}</h3>
              <p className="use-case-flow">{example.flow}</p>
              <p className="use-case-description">{example.text}</p>
            </article>
          ))}
        </div>
        <p className="use-case-footnote">Every workflow is scoped with its data access, human decision points, and acceptance checks before implementation.</p>
      </section>

      <section className="sample-plan-section section-shell" id="sample-plan">
        <div className="sample-plan-heading">
          <div>
            <p className="eyebrow eyebrow-ink"><span className="eyebrow-dot" /> AN ILLUSTRATIVE ENGAGEMENT</p>
            <h2>From workflow<br /><span>to working handoff.</span></h2>
          </div>
          <p>This example shows the shape of a project—not a fixed schedule or promised result. Exact scope and timing depend on your systems, access, and agreed priorities.</p>
        </div>
        <ol className="sample-plan-phases">
          {samplePhases.map((phase) => (
            <li className="sample-plan-phase" key={phase.number}>
              <span className="sample-plan-number">{phase.number}</span>
              <h3>{phase.title}</h3>
              <p>{phase.text}</p>
              <strong>{phase.output}</strong>
            </li>
          ))}
        </ol>
        <div className="sample-project-bundle">
          <div className="sample-project-heading">
            <span className="sample-plan-number">EXAMPLE PROJECT BUNDLE</span>
            <p>Possible starting points, selected only if they fit your business.</p>
          </div>
          <div className="sample-project-list">
            {sampleProjects.map((project) => (
              <article className="sample-project" key={project.number}>
                <span className="item-number">{project.number}</span>
                <div><h3>{project.title}</h3><p>{project.flow}</p></div>
              </article>
            ))}
          </div>
        </div>
        <p className="sample-plan-footnote">No vendor is preselected. Any fourth project, delivery sequence, third-party fees, and acceptance criteria are agreed with you before implementation.</p>
      </section>

      <section className="process-section" id="process">
        <div className="process-shell">
          <div className="process-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-dot" /> FROM FIRST LOOK TO INTEGRATION</p>
            <h2>A straightforward<br />way to <span>get moving.</span></h2>
            </div>
            <p className="process-aside">Good implementation starts by understanding how the work happens today, then selecting platforms and projects that fit.</p>
          </div>
          <div className="process-list">
            {steps.map((step) => (
              <article className="process-step" key={step.number}>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                <span className="step-arrow" aria-hidden="true"><Arrow diagonal /></span>
              </article>
            ))}
          </div>
          <div className="process-footer"><span>THE OUTCOME: A WORKFLOW YOUR TEAM CAN ACTUALLY USE.</span><span>NO BLACK BOXES. NO BIG REVEALS.</span></div>
        </div>
      </section>

      <section className="price-section section-shell">
        <div className="price-stamp"><span>ONE</span><span>FOCUSED</span><span>ENGAGEMENT</span><b>$</b></div>
        <div className="price-copy">
          <p className="eyebrow eyebrow-ink"><span className="eyebrow-dot" /> CLEAR BEFORE WE BEGIN</p>
          <h2>Know the fee.<br /><span>Know the scope.</span></h2>
          <p>The engagement starts with <strong>$8,000 upfront</strong> for the three-platform, three-to-four-project scope. Monitoring, maintenance, and optimization are <strong>$1,000 per month</strong>, beginning 30 days after payment and renewing monthly until canceled.</p>
          <a className="text-link ink-link" href="#faq">How the fixed fee works <Arrow diagonal /></a>
          <p className="business-target">Business target: 10 client engagements. This is a growth goal, not a limit on availability.</p>
        </div>
      </section>

      <section className="feedback-section section-shell" id="feedback">
        <div className="feedback-copy">
          <p className="eyebrow eyebrow-ink"><span className="eyebrow-dot" /> CLIENT FEEDBACK</p>
          <h2>Trust is earned.<br /><span>Never made up.</span></h2>
          <p>There are no client testimonials published here yet. We will add real feedback only after an engagement and only with the client's permission—never invented quotes, names, or performance claims.</p>
        </div>
        <aside className="feedback-card">
          <span className="feedback-card-label">WHAT YOU CAN REVIEW BEFORE WORK BEGINS</span>
          <ul>
            <li>A written scope for the three to four agreed projects</li>
            <li>Platform choices and known third-party costs</li>
            <li>Owners, dependencies, review points, and acceptance checks</li>
            <li>Handoff notes and the monthly support terms</li>
          </ul>
          <p>Clear scope is the proof available up front. Client stories belong here once they are real and approved.</p>
        </aside>
      </section>

      <section className="fit-call-section section-shell" id="fit-call">
        <div className="fit-call-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> BEFORE YOU DECIDE</p>
          <h2>Let’s check<br /><span>the fit first.</span></h2>
          <p>Request a 20-minute conversation about one workflow, your current tools, and whether the engagement scope makes sense for your team.</p>
          <a className="button button-lime fit-call-button" href={fitCallHref}>Request a 20-minute fit call <Arrow diagonal /></a>
          <p className="fit-call-confirmation">This opens an email request; it does not reserve a time. Include your time zone and 2–3 preferred windows. We’ll reply by email to confirm availability.</p>
        </div>
        <aside className="fit-call-agenda">
          <span className="feedback-card-label">A SHORT, PRACTICAL CONVERSATION</span>
          <ol>
            <li><span>01</span><p>The workflow you want to improve and how it works today</p></li>
            <li><span>02</span><p>Relevant systems, access constraints, and human review needs</p></li>
            <li><span>03</span><p>Whether three platforms and three to four projects look like a fit</p></li>
          </ol>
          <p>No confidential files, credentials, or sensitive customer data are needed to request a call.</p>
        </aside>
      </section>

      <section className="checkout-section" id="checkout">
        <div className="checkout-shell">
          <div className="checkout-heading">
            <p className="eyebrow eyebrow-ink"><span className="eyebrow-dot" /> START THE ENGAGEMENT</p>
            <h2>Clear terms.<br /><span>Then secure checkout.</span></h2>
            <p>One-time integration payment today, followed by monthly monitoring, maintenance, and optimization starting 30 days later.</p>
          </div>
          <div className="checkout-card">
            <div className="checkout-schedule"><div><span>TODAY</span><strong>$8,000</strong><small>One-time integration fee</small></div><b aria-hidden="true">→</b><div><span>FROM DAY 30</span><strong>$1,000<span>/mo</span></strong><small>Monitoring, maintenance &amp; optimization</small></div></div>
            <CheckoutForm />
          </div>
        </div>
      </section>

      <section className="faq-section" id="faq">
        <div className="faq-shell">
          <div className="faq-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> GOOD QUESTIONS</p>
            <h2>Clear answers,<br /><span>before we start.</span></h2>
            <p>Not sure if it fits? Send the workflow you have in mind and we’ll start there.</p>
            <a className="text-link light-link" href="#contact">Ask us directly <Arrow diagonal /></a>
          </div>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <details className="faq-item" key={faq.question} open={index === 0}>
                <summary><span>{faq.question}</span><span className="faq-toggle" aria-hidden="true">+</span></summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-section section-shell" id="contact">
        <div className="contact-number">LET’S MAKE A FIRST<br />USE CASE REAL <span>↘</span></div>
        <div className="contact-main">
          <p className="eyebrow eyebrow-ink"><span className="eyebrow-dot" /> START WITH A CONVERSATION</p>
          <h2>What work would<br /><span>you give back to AI?</span></h2>
          <p>Tell us what your team does today and where it gets stuck. We’ll talk through whether a focused integration makes sense.</p>
          <a className="button button-dark" href={`mailto:${EMAIL}?subject=AI%20integration%20inquiry`}>Send an inquiry <Arrow diagonal /></a>
          <a className="contact-email" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </div>
        <div className="contact-corner" aria-hidden="true"><BrandMark /><span>HUMAN<br />FIRST<br />SYSTEMS</span></div>
      </section>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#top"><BrandMark /><span>AI<span className="brand-light">/</span>CONSULTING</span></a>
        <span className="footer-note">PRACTICAL AI INTEGRATION, WITH PEOPLE IN THE LOOP.</span>
        <a href="#top" className="back-top">BACK TO TOP ↑</a>
      </footer>
    </main>
  );
}
