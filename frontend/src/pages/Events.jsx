import React, { useState, useEffect } from 'react'
import axios from 'axios'
import config from '../config'

function Events() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState(null)

  useEffect(() => {
    // Get current user from localStorage
    const userData = localStorage.getItem('user')
    if (userData) {
      setCurrentUser(JSON.parse(userData))
    }
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    try {
      const response = await axios.get(`${config.API_URL}/api/events`)
      setEvents(response.data)
    } catch (error) {
      console.error('Error fetching events:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRSVP = async (eventId) => {
    try {
      const token = localStorage.getItem('token')
      await axios.post(`${config.API_URL}/api/events/${eventId}/rsvp`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      alert('🎉 RSVP Successful! See you at the event!')
      fetchEvents()
    } catch (error) {
      alert(error.response?.data?.message || 'RSVP failed')
    }
  }

  const handleDeleteEvent = async (eventId, eventTitle) => {
    if (!confirm(`Are you sure you want to delete "${eventTitle}"? This action cannot be undone.`)) {
      return
    }

    try {
      const token = localStorage.getItem('token')
      await axios.delete(`${config.API_URL}/api/events/${eventId}/delete`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      alert('🗑️ Event deleted successfully!')
      fetchEvents()
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete event')
    }
  }

  const downloadAttendees = async (eventId, eventTitle) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        alert('Please login to download attendees')
        return
      }
      
      const response = await axios.get(`${config.API_URL}/api/events/${eventId}/attendees`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      const data = response.data
      
      if (!data.attendees || data.attendees.length === 0) {
        alert('No attendees found for this event')
        return
      }
      
      // Escape CSV values properly
      const escapeCSV = (value) => {
        if (value === null || value === undefined) return ''
        const str = String(value)
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`
        }
        return str
      }
      
      const csvRows = [
        ['Name', 'Email', 'Event', 'Date', 'Location'].map(escapeCSV).join(','),
        ...data.attendees.map(attendee => [
          escapeCSV(attendee.name || 'N/A'),
          escapeCSV(attendee.email || 'N/A'),
          escapeCSV(data.eventTitle || eventTitle),
          escapeCSV(data.eventDate ? new Date(data.eventDate).toLocaleDateString() : 'N/A'),
          escapeCSV(data.eventLocation || 'N/A')
        ].join(','))
      ]
      
      const csvContent = csvRows.join('\n')
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${eventTitle.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_')}_attendees.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
      
      alert(`📊 Downloaded ${data.attendees.length} attendees for "${eventTitle}"`)
    } catch (error) {
      console.error('Download error:', error)
      const errorMsg = error.response?.data?.message || error.message || 'Failed to download attendees'
      alert(`Error: ${errorMsg}`)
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

  const openPosterInNewTab = (posterUrl, eventTitle) => {
    window.open(posterUrl, '_blank')
  }

  const canDeleteEvent = (event) => {
    return currentUser && (event.organizer === currentUser.id || currentUser.role === 'admin')
  }

  const isEventCreator = (event) => {
    return currentUser && (event.organizer === currentUser.id || currentUser.role === 'admin')
  }

  if (loading) return (
    <div className="loading">
      <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🎪</div>
      <div>Loading amazing events...</div>
    </div>
  )

  return (
    <div>
      {/* Hero Section */}
      <div className="events-hero">
        <div className="container">
          <h1>Discover Amazing Events</h1>
          <p>Book tickets for the best events in your city</p>
        </div>
      </div>

      {/* Events Section */}
      <div className="events-section">
        <div className="container">
          <h2 className="section-title">🔥 Trending Events</h2>
          
          {events.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎭</div>
              <h3>No Events Available</h3>
              <p>Be the first to create an amazing event!</p>
            </div>
          ) : (
            <div className="event-grid">
              {events.map(event => (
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
                    
                    {/* Delete button for event owners */}
                    {canDeleteEvent(event) && (
                      <button
                        onClick={() => handleDeleteEvent(event.id, event.title)}
                        style={{
                          position: 'absolute',
                          top: '8px',
                          right: '8px',
                          background: 'rgba(248, 68, 100, 0.9)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '50%',
                          width: '32px',
                          height: '32px',
                          cursor: 'pointer',
                          fontSize: '14px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                        title="Delete Event"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                  <div className="event-content">
                    <h3 className="event-title">{event.title}</h3>
                    
                    <div className="event-meta">
                      <span>📅 {new Date(event.date).toLocaleDateString('en-US', { 
                        weekday: 'short', 
                        month: 'short', 
                        day: 'numeric' 
                      })}</span>
                    </div>
                    
                    <div className="event-meta">
                      <span>📍 {event.location}</span>
                    </div>
                    
                    <div className="event-meta">
                      <span>🎪 {event.organizerName || 'Event Organizer'}</span>
                    </div>
                    
                    <p className="event-description">
                      {event.description.length > 100 
                        ? event.description.substring(0, 100) + '...' 
                        : event.description}
                    </p>
                    
                    <div className="event-footer">
                      <div className="event-price">
                        <span style={{ fontSize: '0.8rem', color: '#cccccc' }}>
                          {event.attendees?.length || 0}/{event.maxAttendees} booked
                        </span>
                      </div>
                      {isEventCreator(event) ? (
                        <button 
                          onClick={() => downloadAttendees(event.id, event.title)}
                          className="btn btn-secondary"
                          style={{ background: '#28a745', borderColor: '#28a745' }}
                        >
                          📊 Download List
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleRSVP(event.id)}
                          className="btn btn-primary"
                          disabled={(event.attendees?.length || 0) >= event.maxAttendees}
                        >
                          {(event.attendees?.length || 0) >= event.maxAttendees ? '🔒 Sold Out' : '🎫 Book Now'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Events