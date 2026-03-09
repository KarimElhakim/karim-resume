import React from 'react'

const WorkExperienceSection = ({ workHistory, baseUrl = '' }) => {
  return (
    <section className="work-experience-section">
      <div className="container">
        <h2 className="section-title">My work</h2>
        {workHistory.map((job, index) => (
          <div key={index} className="work-item">
            <div className="work-header">
              <div>
                <h3 className="work-title">{job.title}</h3>
                <h4 className="work-company">{job.company} | {job.period}</h4>
              </div>
              <img
                src={`${baseUrl}${job.logoFile}`}
                alt={`${job.company} Logo`}
                className="company-logo"
                onError={(e) => { e.target.style.display = 'none' }}
              />
            </div>
            <p className="work-description">{job.description}</p>
            <ul className="work-achievements">
              {job.achievements.map((achievement, i) => (
                <li key={i}>{achievement}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

export default WorkExperienceSection
