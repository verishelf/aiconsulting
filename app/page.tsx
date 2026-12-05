const EMAIL = "hello@aiconsulting.com";

const deliverables = [
  {
    number: "01",
    title: "Workflow discovery",
    text: "Map a real, repeatable piece of work—where time goes, what tools are already in play, and where a useful AI assist could fit.",
  },
  {
    number: "02",
    title: "A practical integration plan",
    text: "Choose one high-value, appropriately scoped workflow and define how people, data, and AI tools should work together.",
  },
  {
    number: "03",
    title: "One working implementation",
    text: "Configure and integrate the agreed workflow, with sensible review steps and human oversight built into the handoff.",
  },
  {
    number: "04",
    title: "Team handoff",
    text: "Give your team clear operating notes, a walkthrough, and the next-step recommendations to keep improving with confidence.",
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
    title: "Choose the right first use case",
    text: "Together, we select a specific, useful opportunity and agree what is—and is not—in scope.",
  },
  {
    number: "03",
    title: "Build it into the workflow",
    text: "We configure the agreed AI-assisted process, connect the relevant tools, and make review points clear.",
  },
  {
    number: "04",
    title: "Put your team in control",
    text: "Your team gets a walkthrough and practical documentation, not a mysterious system no one knows how to run.",
  },
];

const faqs = [
  {
    question: "What does the $8,000 cover?",
    answer:
      "It covers the scoped engagement: workflow discovery, a practical integration plan, one agreed AI-assisted workflow implementation, and a team handoff with operating notes. We confirm the exact scope with you before work begins.",
  },
  {
    question: "Is $8,000 the price for every project?",
    answer:
      "It is the fixed fee for the engagement described here, once the agreed scope is confirmed. If your needs call for more than one workflow or a different level of integration, we will discuss that separately before any additional work is agreed.",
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
          <a href="#process">Process</a>
          <a href="#faq">FAQ</a>
        </nav>
        <a className="header-cta" href="#contact">Let’s talk <Arrow diagonal /></a>
      </header>

      <section className="hero dark-section" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> PRACTICAL AI, BUILT AROUND YOUR BUSINESS</p>
          <h1>Make AI part of <span>how your business works.</span></h1>
          <p className="hero-description">A focused integration engagement to take one real business workflow from “we could use AI” to a practical, working part of the day.</p>
          <div className="hero-actions">
            <a className="button button-lime" href="#contact">Talk through a workflow <Arrow diagonal /></a>
            <a className="text-link light-link" href="#approach">See what’s included <span>↓</span></a>
          </div>
          <div className="hero-proofline"><span className="hero-index">01 / BUSINESS AI INTEGRATION</span><span>ONE CLEAR SCOPE. ONE FIXED FEE.</span></div>
        </div>
        <div className="hero-art"><WorkflowGraphic /></div>
        <div className="hero-price"><span className="price-label">THE FOCUSED ENGAGEMENT</span><strong>$8,000</strong><span className="price-note">Fixed fee for the agreed scope</span><span className="price-orbit" aria-hidden="true">↗</span></div>
      </section>

      <div className="principle-strip" aria-label="Engagement principles">
        <span>START WITH THE WORK</span><i />
        <span>KEEP PEOPLE IN CONTROL</span><i />
        <span>BUILD FOR REAL USE</span><i />
        <span>MAKE THE HANDOFF CLEAR</span>
      </div>

      <section className="offer section-shell" id="approach">
        <div className="section-heading">
          <p className="eyebrow eyebrow-ink"><span className="eyebrow-dot" /> THE ENGAGEMENT</p>
          <h2>Less AI theatre.<br /><span>More useful work.</span></h2>
        </div>
        <div className="offer-intro">
          <p className="section-lede">AI should earn its place in your business. We help identify a sensible first opportunity, integrate it into one agreed workflow, and give your team a clear way to run it.</p>
          <p className="scope-note"><span className="note-mark">↳</span> A defined first implementation—not an open-ended transformation promise. We agree what fits before work begins.</p>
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

      <section className="process-section" id="process">
        <div className="process-shell">
          <div className="process-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-dot" /> FROM FIRST LOOK TO INTEGRATION</p>
              <h2>A straightforward<br />way to <span>get moving.</span></h2>
            </div>
            <p className="process-aside">Good implementation starts by understanding how the work happens today—not by dropping a tool on top of it.</p>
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
          <p>The engagement is <strong>$8,000</strong> for the agreed first workflow integration. Before work starts, we’ll confirm the use case, deliverables, access needed, and schedule together.</p>
          <a className="text-link ink-link" href="#faq">How the fixed fee works <Arrow diagonal /></a>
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
