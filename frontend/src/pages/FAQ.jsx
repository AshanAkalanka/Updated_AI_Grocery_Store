import React, { useState } from 'react';
import './StaticPages.css';

const faqs = [
  { question: "How do I obtain product samples from you?", answer: "Samples can be requested through our customer support team or selected during checkout." },
  { question: "Do you ship Internationally?", answer: "Currently, we only ship islandwide within Sri Lanka." },
  { question: "Where can I buy FreshCart products?", answer: "You can purchase directly from this website or visit our physical stores." },
  { question: "What payment types do you offer?", answer: "We accept Visa, Mastercard, AMEX, and Cash on Delivery." },
  { question: "Are FreshCart products suitable to use during pregnancy?", answer: "Yes, our organic range is perfectly safe, but please consult your physician." },
  { question: "What assurance can you provide that your products are not tested on animals?", answer: "We are 100% cruelty-free and certified by major ethical standards." },
  { question: "Delivery Timeframes", answer: "Standard delivery takes 1-3 business days within Colombo and suburbs." },
  { question: "I do not want to receive any emails anymore. How do I unsubscribe?", answer: "You can click the unsubscribe link at the bottom of any promotional email." }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="faq-container">
      <div className="faq-page-title">
        <h1>FAQ</h1>
      </div>
      <div className="faq-layout">
        <div className="faq-left">
          <h2>Frequently Asked Questions</h2>
          <h3>Need Help?</h3>
          <p>Let us know if you have a question. We're here to assist you.</p>
          <img src="https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&q=80" alt="FreshCart Products" />
        </div>
        <div className="faq-right">
          {faqs.map((faq, index) => (
            <div key={index} className="faq-item">
              <div className="faq-question" onClick={() => toggleFaq(index)}>
                <div className="faq-question-text">
                  <span className={`faq-arrow ${openIndex === index ? 'open' : ''}`}>➔</span>
                  {faq.question}
                </div>
                <span className="faq-toggle-icon">{openIndex === index ? '-' : '+'}</span>
              </div>
              {openIndex === index && (
                <div className="faq-answer">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
