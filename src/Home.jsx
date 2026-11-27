

import { useNavigate } from 'react-router-dom';

export default function Home() {
  console.log("HOME COMPONENT RENDERED");
  const navigate = useNavigate();

  return (
    <div className="home">

      {/* Navbar */}
      <nav className="home-navbar">
        <h2>EchoInk</h2>

        <div>
          <button onClick={() => navigate('/login')}>
            Login
          </button>

          <button onClick={() => navigate('/signup')}>
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="home-hero">
        <p>YOUR PERSONAL ARCHIVE</p>

        <h1>
          Your thoughts deserve
          <br />
          <em>a place to stay.</em>
        </h1>

        <p>
          Capture your memories, understand your moods,
          and explore your thoughts with Keeper of Echoes.
        </p>
      </section>

      {/* About EchoInk */}
      <section className="about-section">
        <p className="eyebrow">MORE THAN A JOURNAL</p>

        <h2>
          A home for every thought,
          <br />
          <em>every feeling, every memory.</em>
        </h2>

        <p>
          EchoInk is your personal digital archive.
          Preserve your experiences, organize your
          thoughts, and discover the emotions behind
          the moments that shape your life.
        </p>
      </section>

      {/* Features */}
      <section className="features-section">
        <p className="eyebrow">EXPLORE ECHOINK</p>

        <h2>Everything in one place.</h2>

        <div className="features-grid">

          <div className="feature">
            <h3>Smart Journaling</h3>
            <p>Write and preserve your everyday memories.</p>
          </div>

          <div className="feature">
            <h3>Journal Search</h3>
            <p>Find entries by title and mood.</p>
          </div>

          <div className="feature">
            <h3>Mood Analytics</h3>
            <p>Discover patterns in your emotions.</p>
          </div>

          <div className="feature">
            <h3>Keeper of Echoes</h3>
            <p>Reflect on your thoughts with AI.</p>
          </div>

        </div>
      </section>

      {/* Keeper of Echoes */}
      <section className="keeper-section">
        <p className="eyebrow">MEET YOUR AI COMPANION</p>

        <h2>
          Keeper of <em>Echoes.</em>
        </h2>

        <p>
          Some thoughts deserve more than a passing moment.
          Keeper of Echoes helps you explore your questions
          and reflect on the experiences you've recorded.
        </p>
      </section>

      {/* Final Call to Action */}
      <section className="cta-section">
        <h2>Your story is worth keeping.</h2>

        <p>
          Begin preserving the moments that make you, you.
        </p>

        <button onClick={() => navigate('/signup')}>
          Begin Your Journey
        </button>
      </section>

    </div>
  );
}
