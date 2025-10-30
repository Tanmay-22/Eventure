import React, { useState, useEffect } from 'react'
import axios from 'axios'
import config from '../config'

function MyEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMyEvents()
  }, [])

  const fetchMyEvents = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.get(`${config.API_URL}/api/events/user/my-events`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setEvents(response.data)
    } catch (error) {
      console.error('Error fetching my events:', error)
    } finally {
      setLoading(false)
    }
  }

  const getEventEmoji = (title) => {
    const lower = title.toLowerCase()
    if (lower.includes('music') || lower.includes('concert')) return '🎵'
    if (lower.includes('tech') || lower.includes('workshop')) return '💻'
    if (lower.includes('food') || lower.includes('festival')) return '🍕'
    if (lower.includes('art') || lower.includes('exhibition')) return '🎨'
    if (lower.includes('sport') || lower.includes('game')) return '⚽'
    return '🎪'
  }

  const getEventStatus = (eventDate) => {
    const now = new Date()
    const eventDateTime = new Date(eventDate)
    
    if (eventDateTime > now) {
      return { status: 'upcoming', color: '#22c55e', text: 'Upcoming' }
    } else {
      return { status: 'completed', color: '#6b7280', text: 'Completed' }
    }
  }

  const openPosterInNewTab = (posterUrl, eventTitle) => {
    window.open(posterUrl, '_blank')
  }

  if (loading) return (
    <div className="loading">
      <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🎫</div>
      <div>Loading your events...</div>
    </div>
  )

  return (
    <div className="my-events-container">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h1 style={{ color: '#ffffff', fontSize: '2.5rem', fontWeight: '700', marginBottom: '0.5rem' }}>
            My Events
          </h1>
          <p style={{ color: '#cccccc', fontSize: '1.1rem' }}>
            Your booked events and experiences
          </p>
        </div>

        {events.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎭</div>
            <h3>No Events Booked Yet</h3>
            <p>Discover amazing events and book your first experience!</p>
            <a href="/events" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              🎪 Explore Events
            </a>
          </div>
        ) : (
          <div className="event-grid">
            {events.map(event => {
              const eventStatus = getEventStatus(event.date)
              return (
                <div key={event.id} className="event-card">
                  <div className="event-image" style={{ position: 'relative', overflow: 'hidden' }}>
                    {event.posterUrl ? (
                      <img 
                        src={event.posterUrl} 
                        alt={event.title}
                        style={{ 
                          width: '100%', 
                          height: '200px', 
                          objectFit: 'cover',
                          cursor: 'pointer'
                        }}
                        onClick={() => openPosterInNewTab(event.posterUrl, event.title)}
                        title="Click to view full image"
                      />
                    ) : (
                      <div style={{ 
                        height: '200px',
                        background: 'linear-gradient(45deg, var(--primary-red), #8b1538)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '3rem',
                        color: 'white'
                      }}>
                        {getEventEmoji(event.title)}
                      </div>
                    )}
                  </div>
                  <div className="event-content">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <h3 className="event-title">{event.title}</h3>
                      <span style={{ 
                        background: eventStatus.color, 
                        color: 'white', 
                        padding: '0.25rem 0.5rem', 
                        borderRadius: '12px', 
                        fontSize: '0.75rem',
                        fontWeight: '600'
                      }}>
                        {eventStatus.text}
                      </span>
                    </div>
                    
                    <div className="event-meta">
                      <span>📅 {new Date(event.date).toLocaleDateString('en-US', { 
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}</span>
                    </div>
                    
                    <div className="event-meta">
                      <span>📍 {event.location}</span>
                    </div>
                    
                    <div className="event-meta">
                      <span>🎪 {event.organizerName || 'Event Organizer'}</span>
                    </div>
                    
                    <p className="event-description">
                      {event.description.length > 120 
                        ? event.description.substring(0, 120) + '...' 
                        : event.description}
                    </p>
                    
                    <div className="event-footer" style={{ marginTop: '1.5rem' }}>
                      <div style={{ color: '#22c55e', fontWeight: '600', fontSize: '0.9rem' }}>
                        ✅ Confirmed Booking
                      </div>
                      {eventStatus.status === 'upcoming' && (
                        <button className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>
                          📱 Add to Calendar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyEvents