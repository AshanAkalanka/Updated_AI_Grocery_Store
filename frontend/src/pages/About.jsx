import React from 'react';
import './StaticPages.css';

export default function About() {
  return (
    <div className="static-page">
      <div className="about-container">
        <h1 className="about-title">The FreshCart Story</h1>
        <div className="about-content">
          <p>Welcome to FreshCart, your trusted online grocery store for fresh, high-quality products delivered directly to your doorstep.</p>
          <p>We make grocery shopping simple by offering a wide range of fresh fruits, vegetables, dairy products, beverages, snacks, household essentials and everyday food items in one convenient place.</p>
          <p>FreshCart carefully selects products from trusted suppliers to ensure freshness, quality and value. Our easy-to-use platform allows customers to quickly browse products, add items to their cart and place orders securely.</p>
          <p>Our goal is to save you time and make your daily shopping experience faster, easier and more enjoyable. Whether you are buying weekly groceries or a few essential items, FreshCart is always ready to serve you.</p>
          <p>FreshCart is committed to providing excellent customer service, affordable prices, secure payments and reliable delivery for a convenient and satisfying grocery shopping experience.</p>
        </div>
      </div>
    </div>
  );
}
