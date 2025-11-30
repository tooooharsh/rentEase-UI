import React, { useEffect } from "react";
import "../styles/property-details.css";

export default function Toast({ message, type = "success", duration = 3000, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => onClose?.(), duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div className={`toast ${type}`}>
      <i className={`fas ${
        type === "success" ? "fa-check-circle" :
        type === "error" ? "fa-times-circle" : "fa-info-circle"
      }`} />
      <span className="toast-message">{message}</span>
      <button className="toast-close" onClick={onClose}>×</button>
    </div>
  );
}
