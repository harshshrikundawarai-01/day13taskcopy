import React from 'react'

export default function StudentEvalution({ evaluation, candidateName, candidateRole, onRetry }) {
  if (!evaluation) return null;

  const { summary, strength, weakness, rating, thingsToImprove, finalResult } = evaluation;

  let resultColor = 'var(--text-primary)';
  let resultBg = 'var(--background-start)';
  
  if (finalResult === 'Hire') {
    resultColor = '#065f46';
    resultBg = '#d1fae5';
  } else if (finalResult === 'Consider') {
    resultColor = '#92400e';
    resultBg = '#fef3c7';
  } else if (finalResult === 'Reject') {
    resultColor = '#991b1b';
    resultBg = '#fee2e2';
  }

  return (
    <div className="glass-card" style={{ maxWidth: 900 }}>
      <div className="text-center mb-6">
        <h1>Interview Evaluation</h1>
        <p className="subtitle" style={{ marginBottom: 0 }}>
          Candidate: <strong style={{ color: 'var(--text-primary)' }}>{candidateName}</strong> | 
          Role: <strong style={{ color: 'var(--text-primary)' }}>{candidateRole}</strong>
        </p>
      </div>
      
      {/* Hero Score Section */}
      <div className="flex items-center justify-between mb-6" style={{ background: resultBg, color: resultColor, padding: '2rem', borderRadius: 'var(--radius-lg)', boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 800, color: 'inherit' }}>{finalResult}</h2>
          <p style={{ margin: '0.5rem 0 0 0', fontWeight: 600, opacity: 0.9 }}>Recommendation</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1 }}>{rating}<span style={{ fontSize: '1.5rem', opacity: 0.7 }}>/5</span></div>
          <p style={{ margin: '0.5rem 0 0 0', fontWeight: 600, opacity: 0.9 }}>Overall Rating</p>
        </div>
      </div>

      <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f9fafb', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--primary-color)' }}>
        <h3 style={{ marginBottom: '0.75rem', color: 'var(--primary-color)' }}>Summary</h3>
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{summary}</p>
      </div>

      {/* Grid Layout for Strengths & Weaknesses */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ background: '#f0fdf4', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid #bbf7d0' }}>
          <div className="flex items-center gap-4 mb-4">
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#d1fae5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>✓</div>
            <h3 style={{ margin: 0, color: '#065f46' }}>Strengths</h3>
          </div>
          <ul style={{ paddingLeft: '1.5rem', margin: 0, color: '#166534' }}>
            {strength?.map((s, i) => <li key={i} style={{ marginBottom: '0.5rem' }}>{s}</li>)}
          </ul>
        </div>

        <div style={{ background: '#fef2f2', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid #fecaca' }}>
          <div className="flex items-center gap-4 mb-4">
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>✕</div>
            <h3 style={{ margin: 0, color: '#991b1b' }}>Weaknesses</h3>
          </div>
          <ul style={{ paddingLeft: '1.5rem', margin: 0, color: '#991b1b' }}>
            {weakness?.map((w, i) => <li key={i} style={{ marginBottom: '0.5rem' }}>{w}</li>)}
          </ul>
        </div>
      </div>

      {/* Things to Improve */}
      <div style={{ background: '#fffbeb', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid #fde68a', marginBottom: '2.5rem' }}>
        <div className="flex items-center gap-4 mb-4">
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>!</div>
          <h3 style={{ margin: 0, color: '#92400e' }}>Actionable Improvements</h3>
        </div>
        <ul style={{ paddingLeft: '1.5rem', margin: 0, color: '#92400e' }}>
          {thingsToImprove?.map((t, i) => <li key={i} style={{ marginBottom: '0.5rem' }}>{t}</li>)}
        </ul>
      </div>

      <div className="text-center">
        <button onClick={onRetry} className="btn btn-secondary">
          Return to Setup
        </button>
      </div>
    </div>
  )
}
