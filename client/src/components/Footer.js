import React from 'react';
import './Footer.css';

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="footer-content">
        <p>&copy; {currentYear} D&D Онлайн Платформа. Все права защищены.</p>
        <p className="footer-credits">
          Сделано с ❤️ для любителей D&D
        </p>
      </div>
    </footer>
  );
}

export default Footer;