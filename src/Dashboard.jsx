import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api';
import './Dashboard.css'
import {
  BookOpen,
  PenLine,
  Sparkles,
  Feather,
  ChevronRight
} from 'lucide-react';

export default function Dashboard() {
  const go = useNavigate();

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch dashboard data
  useEffect(() => {
    async function fetchOverview() {
      try {
        const response = await api.get('/User/overview');
        setOverview(response.data);
      } catch (err) {
        console.error('Dashboard error:', err);
        setError('Unable to load your dashboard.');
      } finally {
        setLoading(false);
      }
    }

    fetchOverview();
  }, []);

  // Format journal date
  function formatDate(date) {
    if (!date) return 'Date unavailable';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  if (loading) {
    return (
      <div className="archive-loading">
        Loading your archive...
      </div>
    );
  }
  if (error) {
    return (
      <section className="page dashboard-error">
        <div className="dashboard-error-icon">🪶</div>

        <h2>Lost in the echoes</h2>

        <p>
          We couldn't retrieve your archive right now.
          Please try again in a moment.
        </p>

        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </section>
    );
  }

  return (
    <section className="page">

      {/* Welcome Section */}
      <div className="eyebrow">
        YOUR PERSONAL ARCHIVE <span>✦</span> TODAY
      </div>

      <h1>
        Welcome back,<br />
        <em>{overview?.fullName || 'Keeper of memories.'}</em>
      </h1>

      <p className="lead">
        A quiet space for your thoughts, reflections,
        and the stories that shape you.
      </p>

      <div className="hero-actions">
        <button className="primary" onClick={() => go('/journals')}>
          <PenLine size={17} /> Write a journal
        </button>

        <button className="secondary" onClick={() => go('/keeper')}>
          <Sparkles size={17} /> Ask Keeper of Echoes
        </button>
      </div>

      {/* Statistics Section */}
      <div className="section-head">
        <button className="text-btn" onClick={() => go('/journals')}>
          View journals <ChevronRight size={15} />
        </button>
      </div>

      <div className="stats">

        {/* Total Journals */}
        <div className="stat">
          <span className="stat-icon"><BookOpen /></span>
          <small>JOURNAL ENTRIES</small>
          <strong>{overview?.count ?? 0}</strong>
          <p>Moments preserved</p>
        </div>

        {/* Recent Mood */}
        <div className="stat">
          <span className="stat-icon"><Sparkles /></span>
          <small>RECENT MOOD</small>
          <strong>{overview?.recentMood ?? '—'}</strong>
          <p>Your latest emotion</p>
        </div>

        {/* Recent Activity */}
        <div className="stat">
        <span className="stat-icon"><Feather /></span>
        <small>RECENT ACTIVITY</small>

        <strong>
            {overview?.recentEntry?.name ?? 'No entries yet'}
        </strong>

        <p className="recent-date">
            {overview?.recentEntry?.date
            ? formatDate(overview.recentEntry.date)
            : '—'}
        </p>
        </div>

      </div>

      {/* Keeper's Reflection */}
      <div className="reflection-card">

        <div className="reflection-header">
          <span className="reflection-icon">
            <Sparkles size={20} />
          </span>

          <div>
            <span className="eyebrow">A MOMENT OF WISDOM</span>
            <h2>Keeper's Reflection</h2>
          </div>
        </div>

        <p>
          {overview?.aiReflection ||
            'Your story is just beginning. Write your first journal to receive a reflection.'}
        </p>

        <div className="reflection-footer">
          <Feather size={15} />
          <span>A reflection from your personal archive</span>
        </div>

      </div>
    </section>
  );
}
