import React, { useState } from "react";
import "../styles/property-details.css";
import Toast from "./Toast";

export default function AcquisitionForm({ onSubmit, onCancel }) {
  const [rent, setRent] = useState("");
  const [date, setDate] = useState("");
  const [toast, setToast] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rent || !date) {
      setToast({ message: "Please fill all fields", type: "error" });
      return;
    }
    onSubmit?.({ rent, date });
  };

  return (
    <>
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      <form className="acquisition-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Rent Amount</label>
          <div className="input-with-suffix">
            <input
              type="number"
              placeholder="Enter monthly rent"
              value={rent}
              onChange={(e) => setRent(e.target.value)}
            />
            <span className="input-suffix">₹</span>
          </div>
        </div>

        <div className="form-group">
          <label>Acquisition Date</label>
          <div className="date-input-wrapper">
            <i className="fa fa-calendar" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
            {!date && <span className="date-placeholder">Select date</span>}
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn-submit">
            Submit
          </button>
        </div>
      </form>
    </>
  );
}
