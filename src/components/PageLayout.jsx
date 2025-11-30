import React from "react";
import "../styles/property-details.css";

export default function PageLayout({ title, children }) {
  const breadcrumb = (
    <>
      <a href="#">Home</a>
      <span className="separator">&gt;</span>
      <a href="#">All Properties</a>
      <span className="separator">&gt;</span>
      <span>{title}</span>
    </>
  );
  return (
    <div className="page">
      <header className="header">
        <div className="container">
          <span className="logo">RentEase.AI</span>
          <button className="login-btn">
            <i className="fa fa-user"></i> Log in
          </button>
        </div>
      </header>

      <nav className="breadcrumb">
        <div className="container">{breadcrumb}</div>
      </nav>

      <main className="container">{children}</main>

      <footer className="footer">
        <div className="container footer-content">
          <span className="footer-text">RentEase - Property Management</span>
          <span className="footer-copyright">© 2025 RentEase</span>
        </div>
      </footer>
    </div>
  );
}
