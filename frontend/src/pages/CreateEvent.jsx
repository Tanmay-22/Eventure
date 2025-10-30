import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import config from '../config'

function CreateEvent() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    maxAttendees: 100,
    posterUrl: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [posterPreview, setPosterPreview] = useState('')
  const [uploading, setUploading] = useState(false)
  const navigate = useNavigate()

  const compressImage = (file, maxWidth = 400, quality = 0.7) => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()
      
      img.onload = () => {
        const ratio = Math.min(maxWidth / img.width, maxWidth / img.height)
        canvas.width = img.width * ratio
        canvas.height = img.height * ratio
        
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        const compressedBase64 = canvas.toDataURL('image/jpeg', quality)
        resolve(compressedBase64)
      }
      
      img.src = URL.createObjectURL(file)
    })
  }

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB')
        return
      }
      
      setUploading(true)
      
      try {
        // Compress image to fit DynamoDB 400KB limit
        const compressedImage = await compressImage(file)
        setPosterPreview(compressedImage)
        
        const token = localStorage.getItem('token')
        const response = await axios.post(`${config.API_URL}/api/upload-poster`, {
          image: compressedImage,
          fileName: file.name
        }, {
          headers: { Authorization: `Bearer ${token}` }
        })
        
        setFormData({...formData, posterUrl: response.data.imageUrl})
        setError('')
      } catch (error) {
        setError('Failed to upload poster')
        setPosterPreview('')
      } finally {
        setUploading(false)
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      await axios.post(`${config.API_URL}/api/events`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      })
      navigate('/events')
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create event')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="create-event-container">
      <div className="container">
        <div className="card create-event-card">
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎪</div>
            <h2 style={{ color: '#ffffff', fontSize: '1.8rem', fontWeight: '700' }}>
              Create Amazing Event
            </h2>
            <p style={{ color: '#cccccc', marginTop: '0.5rem' }}>
              Share your passion with the world
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Event Poster</label>
              <input
                type="file"
                className="form-input"
                accept="image/*"
                onChange={handleFileChange}
                style={{ padding: '8px' }}
                disabled={uploading}
              />
              {uploading && (
                <div style={{ marginTop: '0.5rem', color: '#f84464' }}>
                  📤 Uploading to S3...
                </div>
              )}
              {posterPreview && (
                <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                  <img 
                    src={posterPreview} 
                    alt="Poster preview" 
                    style={{ 
                      maxWidth: '200px', 
                      maxHeight: '300px', 
                      borderRadius: '8px',
                      border: '2px solid #404040'
                    }} 
                  />
                  <div style={{ marginTop: '0.5rem', color: '#22c55e', fontSize: '0.9rem' }}>
                    ✅ Uploaded to S3
                  </div>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Event Title</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Summer Music Festival 2024"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Event Description</label>
              <textarea
                className="form-input"
                placeholder="Tell people what makes your event special..."
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                style={{ minHeight: '120px', resize: 'vertical' }}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Date & Time</label>
              <input
                type="datetime-local"
                className="form-input"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Venue</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Central Park, New York"
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Maximum Attendees</label>
              <input
                type="number"
                className="form-input"
                placeholder="100"
                value={formData.maxAttendees}
                onChange={(e) => setFormData({...formData, maxAttendees: parseInt(e.target.value)})}
                min="1"
                max="10000"
                required
              />
            </div>

            {error && <div className="alert-error">{error}</div>}

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button 
                type="button" 
                className="btn btn-secondary" 
                style={{ flex: 1 }}
                onClick={() => navigate('/events')}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ flex: 2 }}
                disabled={loading || uploading}
              >
                {loading ? 'Creating Event...' : '🎪 Create Event'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreateEvent