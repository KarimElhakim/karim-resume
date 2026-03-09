import React from 'react'

const EducationSection = ({ education, baseUrl = '' }) => {
  return (
    <section id="resume" className="education-section">
      <div className="container">
        <h2 className="section-title">Education</h2>
        {education.map((item, index) => (
          <div key={index} className="education-item">
            <div className="education-header">
              <img
                src={`${baseUrl}${item.logoFile}`}
                alt={`${item.institution.split('|')[0].trim()} Logo`}
                className="university-logo"
                onError={(e) => {
                  if (item.logoFallback) e.target.src = `${baseUrl}${item.logoFallback}`
                  else e.target.style.display = 'none'
                }}
              />
              <div>
                <h3 className="education-degree">{item.degree}</h3>
                <h4 className="education-institution">{item.institution}</h4>
              </div>
            </div>
            <p className="education-description">{item.description}</p>
            <a
              href={item.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="education-link"
            >
              {item.linkText}
            </a>
          </div>
        ))}
      </div>
    </section>
  )
}

export default EducationSection
