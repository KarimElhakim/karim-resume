import './ChallengeRail.css'

const CHALLENGE_ICONS = [
  <svg key="icon-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.5v15m7.5-7.5h-15" /></svg>,
  <svg key="icon-1" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h4v11H3V10zm7-6h4v17h-4V4zm7 8h4v9h-4v-9z" /></svg>,
  <svg key="icon-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4h16v16H4V4zm8 8l4-4m-4 4l-4-4m4 4v4" /></svg>,
  <svg key="icon-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
]

export function buildChallengeItems(challengeData) {
  return challengeData.map((item, index) => ({
    icon: CHALLENGE_ICONS[index] ?? null,
    title: item.title,
    items: item.items ?? []
  }))
}

function ChallengeRail({ items }) {
  if (!items || items.length === 0) return null

  return (
    <div className="challenge-rail-wrapper">
      <div className="challenge-rail">
        {items.map((item, index) => (
          <article key={index} className="challenge-card">
            <div className="challenge-card-icon">{item.icon}</div>
            <h3 className="challenge-card-title">{item.title}</h3>
            <ul className="challenge-card-list">
              {item.items.map((bullet, i) => (
                <li key={i}><span className="bullet">•</span>{bullet}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  )
}

export default ChallengeRail
