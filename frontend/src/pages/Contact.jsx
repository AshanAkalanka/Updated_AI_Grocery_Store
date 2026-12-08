import React, { useState } from 'react';
import { useToast } from '../context/ToastContext';
import api from '../api';
import './StaticPages.css';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', comment: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post('/contact', formData);
      addToast('Thank you! Your message has been sent.', 'success');
      setFormData({ name: '', email: '', phone: '', comment: '' });
    } catch (err) {
      addToast('Failed to send message. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  return (
    <div className="static-page">
      <div className="contact-hero">
        <h1>Contact Us!</h1>
      </div>
      <div className="contact-form-container">
        <form className="contact-form" onSubmit={handleSubmit}>
          <input type="text" name="name" placeholder="Name" value={formData.name} onChange={handleChange} required />
          <input type="email" name="email" placeholder="Email *" value={formData.email} onChange={handleChange} required />
          <input type="tel" name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} />
          <textarea name="comment" placeholder="Comment" value={formData.comment} onChange={handleChange} required></textarea>
          <button type="submit" className="contact-submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending...' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  );
}
