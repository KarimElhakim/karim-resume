import React from 'react'
import { FaGithub, FaLinkedin } from 'react-icons/fa'
import { SiGmail } from 'react-icons/si'

const ContactSection = ({ contactInfo, formStatus, onSubmit }) => {
  const mailtoUrl = `mailto:${contactInfo.email}?subject=${contactInfo.emailSubject}&body=${contactInfo.emailBody}`

  return (
    <section id="contact" className="contact-section">
      <div className="container">
        <h2 className="section-title">Let's talk</h2>
        <div className="contact-wrapper">
          <div className="contact-info">
            <h3 className="contact-subtitle">Contact</h3>
            <p className="contact-description">{contactInfo.description}</p>
            <div className="contact-details">
              <p><strong>Location:</strong> {contactInfo.location}</p>
              <p><strong>Email:</strong> <a href={mailtoUrl} className="contact-link">{contactInfo.email}</a></p>
              <p><strong>Phone:</strong> <a href={`tel:${contactInfo.phoneTel}`} className="contact-link">{contactInfo.phone}</a></p>
              <div className="social-links">
                <a href={contactInfo.linkedInUrl} target="_blank" rel="noopener noreferrer" className="social-link">
                  <FaLinkedin className="social-icon" />
                  <span>LinkedIn</span>
                </a>
                <a href={contactInfo.githubUrl} target="_blank" rel="noopener noreferrer" className="social-link">
                  <FaGithub className="social-icon" />
                  <span>GitHub</span>
                </a>
                <a href={mailtoUrl} className="social-link email-link">
                  <SiGmail className="social-icon gmail-icon" style={{ color: '#EA4335' }} />
                  <span>Email</span>
                </a>
              </div>
            </div>
          </div>
          <form className="contact-form" onSubmit={onSubmit}>
            <div className="form-group">
              <input type="text" id="name" name="name" placeholder="Name" required disabled={formStatus.loading} />
            </div>
            <div className="form-group">
              <input type="email" id="email" name="email" placeholder="Email" required disabled={formStatus.loading} />
            </div>
            <div className="form-group">
              <textarea id="message" name="message" rows="5" placeholder="Message" required disabled={formStatus.loading}></textarea>
            </div>
            {formStatus.message && (
              <div className={`form-message ${formStatus.success ? 'success' : formStatus.error ? 'error' : ''}`}>
                {formStatus.message}
              </div>
            )}
            <button type="submit" className="submit-button" disabled={formStatus.loading}>
              {formStatus.loading ? 'Sending...' : 'Submit'}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

export default ContactSection
