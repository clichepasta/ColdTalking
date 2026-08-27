import { useRef } from 'react';
import GlowButton from '../components/GlowButton.jsx';
import TiltCard from '../components/TiltCard.jsx';

const STACK_CARDS = [
  { depth: 10, rotate: -6, subject: 'Quick question, {{first_name}}?', snippet: 'Saw {{company}} is hiring for...' },
  { depth: 18, rotate: 3, subject: 'Following up', snippet: 'Wanted to bump this to the top...' },
  { depth: 26, rotate: -2, subject: 'Worth a quick call?', snippet: 'Happy to share more context on...' },
];

const STEPS = [
  {
    n: '01',
    title: 'Write once, personalize everywhere',
    body: 'One subject and body template with {{first_name}}, {{last_name}}, {{company}}, and {{email}} placeholders.',
  },
  {
    n: '02',
    title: 'Paste your list',
    body: 'One recipient per line. Invalid addresses and duplicates are caught and counted before you send anything.',
  },
  {
    n: '03',
    title: 'Send, watch, and keep the record',
    body: 'Emails go out one at a time with a real delay between them. Every campaign and every recipient result is saved.',
  },
];

export default function Landing() {
  const cardRefs = useRef([]);

  const handleHeroMove = (e) => {
    const bounds = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - bounds.left) / bounds.width - 0.5;
    const py = (e.clientY - bounds.top) / bounds.height - 0.5;

    cardRefs.current.forEach((el, i) => {
      if (!el) return;
      const { depth, rotate } = STACK_CARDS[i];
      el.style.transform = `translate3d(${px * depth}px, ${py * depth}px, 0) rotate(${rotate + px * 4}deg)`;
    });
  };

  const handleHeroLeave = () => {
    cardRefs.current.forEach((el, i) => {
      if (!el) return;
      const { rotate } = STACK_CARDS[i];
      el.style.transform = `translate3d(0, 0, 0) rotate(${rotate}deg)`;
    });
  };

  return (
    <div className="landing">
      <nav className="landing-nav">
        <span className="landing-brand">ColdTalking</span>
        <GlowButton to="/app" variant="ghost" className="glow-btn-small">
          Open Dashboard
        </GlowButton>
      </nav>

      <section className="landing-hero" onMouseMove={handleHeroMove} onMouseLeave={handleHeroLeave}>
        <div className="landing-hero-copy">
          <span className="landing-eyebrow">Lightweight cold outreach</span>
          <h1>Cold email, sent with intention.</h1>
          <p>
            Write a template, paste your list, and send it out one careful email at a time — with
            live progress, a paper trail of every campaign, and nothing sent to spam filters that
            shouldn&apos;t be.
          </p>
          <div className="landing-cta-row">
            <GlowButton to="/app" variant="primary">
              Launch Dashboard
            </GlowButton>
          </div>
        </div>

        <div className="landing-hero-stack" aria-hidden="true">
          {STACK_CARDS.map((card, i) => (
            <div
              key={card.subject}
              ref={(el) => (cardRefs.current[i] = el)}
              className="stack-card"
              style={{ transform: `rotate(${card.rotate}deg)`, zIndex: i }}
            >
              <div className="stack-card-dot" />
              <p className="stack-card-subject">{card.subject}</p>
              <p className="stack-card-snippet">{card.snippet}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-index">
        <h2>How it works</h2>
        <div className="landing-index-grid">
          {STEPS.map((step) => (
            <div key={step.n} className="landing-index-item">
              <span className="landing-index-n">{step.n}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-features">
        <TiltCard className="feature-card">
          <span className="feature-icon">✎</span>
          <h3>Personalize at scale</h3>
          <p>Four placeholders, filled in per recipient, checked with a live test send before you commit.</p>
        </TiltCard>
        <TiltCard className="feature-card">
          <span className="feature-icon">◷</span>
          <h3>Send safely</h3>
          <p>One email at a time, a configurable delay between sends, and an unsubscribe footer on every message.</p>
        </TiltCard>
        <TiltCard className="feature-card">
          <span className="feature-icon">▤</span>
          <h3>Keep the record</h3>
          <p>Every campaign and every recipient result — sent, failed, or pending — saved to Postgres.</p>
        </TiltCard>
      </section>

      <footer className="landing-footer">
        <p>ColdTalking is a small, self-hosted tool. Your SMTP credentials never leave the server.</p>
        <GlowButton to="/app" variant="primary">
          Launch Dashboard
        </GlowButton>
      </footer>
    </div>
  );
}
