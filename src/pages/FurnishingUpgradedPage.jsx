import React, { useState, useEffect } from "react";
import "../styles/furnishing-upgraded.css";
import "../styles/toast.css";
import { useParams, useNavigate } from "react-router-dom";
import { properties } from "../data/properties";
import PageLayout from "../components/PageLayout";

export default function FurnishingUpgradedPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState("cost");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fulfilledRent, setFulfilledRent] = useState("");
  const [fulfilledDate, setFulfilledDate] = useState("");
  const [toast, setToast] = useState(null);
  const [showFulfilmentSummary, setShowFulfilmentSummary] = useState(false);

  // ✅ Load property + upgrade context
  useEffect(() => {
    const upgraded = sessionStorage.getItem("furnishingUpgradedData");
    if (upgraded) {
      const parsed = JSON.parse(upgraded);
      setData(parsed);
      return;
    }
    

    // fallback if direct route access
    if (id) {
      const found = properties.find((p) => p.id === parseInt(id));
      if (found) setData({ property: found, upgradeItems: [] });
      else navigate("/404");
    }
  }, [id, navigate]);

  // ✅ Clear previous fulfilment data
  useEffect(() => {
    sessionStorage.removeItem("fulfilmentData");
  }, []);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2000);
  };

  const handleFulfilmentSubmit = (e) => {
    e.preventDefault();

    if (!fulfilledRent || !fulfilledDate) {
      showToast("Please fill both fields.", "error");
      return;
    }

    const fulfilment = {
      fulfilledRent,
      fulfilledDate,
      propertyId: data.property.id,
      status: "Fulfilled",
    };

    sessionStorage.setItem("fulfilmentData", JSON.stringify(fulfilment));
    closeModal();
    setShowFulfilmentSummary(true);
    showToast("Property marked as fulfilled successfully!", "success");
  };

  if (!data) return <div>Loading...</div>;

  // ✅ Destructure data for convenience
  const {
    property,
    acquiredFor,
    furnishingLevel,
    expectedRentRange,
    totalFixedCost,
    totalMonthlyCost,
    brokerage,
    upgradeItems,
  } = data;

  return (
    <PageLayout title={property.title}>
      {/* ===================== */}
      {/* 🏠 PROPERTY HEADER */}
      {/* ===================== */}
      <section className="property-header">
        <h1 className="property-title">{property.title}</h1>
        <p className="property-date">
          <i className="fa fa-clock"></i>{" "}
          {new Date(property.addedDate).toLocaleString()}
        </p>
      </section>

      {/* ===================== */}
      {/* 🔵 STATUS PROGRESSION */}
      {/* ===================== */}
      <section className="status-progression">
        {property.stages.map((stage, index) => (
          <React.Fragment key={stage}>
            <div
              className={`status-step ${
                stage === "Furnishing Upgraded" ? "completed active" : ""
              } ${
                index < property.stages.indexOf("Furnishing Upgraded")
                  ? "completed"
                  : ""
              }`}
            >
              <div className="status-circle">
                {index < property.stages.indexOf("Furnishing Upgraded") ? (
                  <i className="fa fa-check"></i>
                ) : (
                  <span className="status-num">{index + 1}</span>
                )}
              </div>
              <span className="status-text">{stage}</span>
            </div>
            {index < property.stages.length - 1 && (
              <div
                className={`status-connector ${
                  index < property.stages.indexOf("Furnishing Upgraded")
                    ? "completed"
                    : ""
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </section>

      {/* ===================== */}
      {/* 📊 PROPERTY INFO BAR */}
      {/* ===================== */}
      <section className="property-info-bar">
        <div className="info-section">
          <label>Acquired At</label>
          <div>
            <span className="price">₹{acquiredFor.toLocaleString()}</span>
            <span className="price-period"> /mo</span>
          </div>
        </div>

        <div className="info-section">
          <label>Current Furnishing Level</label>
          <div className="furnishing-level">{data.newFurnishingLevel || furnishingLevel}</div>
        </div>

        <div className="info-section">
          <label>Property Highlights</label>
          <div className="highlights">
            {property.highlights.map((h, i) => (
              <span key={i} className="badge">
                {h}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== */}
      {/* 🧾 TAB HEADER */}
      {/* ===================== */}
      <div className="tabs-header">
        <button
          className={`tab-button ${activeTab === "cost" ? "active" : ""}`}
          onClick={() => setActiveTab("cost")}
        >
          Cost and Commission
        </button>
        <button
          className={`tab-button ${activeTab === "details" ? "active" : ""}`}
          onClick={() => setActiveTab("details")}
        >
          Property Details
        </button>
      </div>

      {/* ===================== */}
      {/* 📄 COST TAB */}
      {/* ===================== */}
      {activeTab === "cost" && (
        <div className="two-column-layout">
          {/* --------------------- */}
          {/* LEFT SECTION */}
          {/* --------------------- */}
          <div className="left-column">
            
            {/* COST SUMMARY */}
<section className="section-card">
  <h2>Cost and Commission Summary</h2>
  <div className="summary-block">
    <div className="summary-inline">
      <span>Expected Rent Range</span>
      <strong>
        ₹{expectedRentRange.min.toLocaleString()} – ₹
        {expectedRentRange.max.toLocaleString()}
      </strong>
    </div>

    <div className="summary-inline">
      <span>Acquisition Rent</span>
      <strong>₹{acquiredFor.toLocaleString()}</strong>
    </div>

    <div className="summary-inline">
      <span>Upgrade Costs</span>
      <strong>₹{totalMonthlyCost.toFixed(2)}</strong>
    </div>

    <div className="summary-inline">
      <span>Brokerage (~15% of Acquisition Rent)</span>
      <strong>₹{(acquiredFor * 0.15).toLocaleString(undefined, {
        maximumFractionDigits: 0,
      })}</strong>
    </div>
  </div>

  {/* ✅ Updated Expected Commission */}
  <div className="expected-rent-section">
    <h3>Expected RentEase Commission</h3>
    {(() => {
      const brokerage = acquiredFor * 0.15;
      const minCommission =
        expectedRentRange.min - acquiredFor - totalMonthlyCost - brokerage;
      const maxCommission =
        expectedRentRange.max - acquiredFor - totalMonthlyCost - brokerage;

      return (
        <strong>
          ₹{minCommission.toLocaleString(undefined, {
            maximumFractionDigits: 0,
          })}{" "}
          – ₹
          {maxCommission.toLocaleString(undefined, {
            maximumFractionDigits: 0,
          })}
        </strong>
      );
    })()}
  </div>
</section>


            {/* UPGRADE SUMMARY */}
            <section className="section-card">
              <h2>Upgrade Summary</h2>
              <div className="summary-inline">
                <span>Furnishing Upgrade Category</span>
                <strong>{furnishingLevel} → {data.newFurnishingLevel || "—"} </strong>
              </div>
              <div className="summary-inline">
                <span>Total Beautification Cost</span>
                <strong>₹{totalFixedCost.toLocaleString()}</strong>
              </div>
              <div className="summary-inline">
                <span>Total Monthly Cost</span>
                <strong>₹{totalMonthlyCost.toFixed(2)}</strong>
              </div>

              {upgradeItems.length > 0 && (
                <table className="items-table">
                  <thead>
                    <tr>
                      <th>Item Name</th>
                      <th>Item Life (yrs)</th>
                      <th>Fixed Cost (₹)</th>
                      <th>Monthly Cost (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upgradeItems.map((item, i) => (
                      <tr key={i}>
                        <td>{item.name}</td>
                        <td>{item.life}</td>
                        <td>₹{parseFloat(item.fixedCost).toLocaleString()}</td>
                        <td>₹{item.monthlyCost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </div>

          {/* --------------------- */}
{/* RIGHT SECTION */}
{/* --------------------- */}
<div className="right-column">
  {showFulfilmentSummary ? (
    (() => {
      const fulfilment = JSON.parse(sessionStorage.getItem("fulfilmentData"));
      const actualRent = parseFloat(
        fulfilment.fulfilledRent.replace(/,/g, "")
      ) || 0;

      // ✅ Core calculation
      const upgradeCost = totalMonthlyCost || 0;
      const brokerage = acquiredFor * 0.15;
      const totalCosts = upgradeCost + brokerage;
      const actualCommission = actualRent - acquiredFor - totalCosts;

      return (
        <div className="section-card fulfilment-summary">
          <h2>Fulfilment Summary</h2>

          <div className="summary-inline">
            <span>Actual Rent</span>
            <strong>₹{actualRent.toLocaleString()}</strong>
          </div>

          <div className="summary-inline">
            <span>Acquisition Rent</span>
            <strong>- ₹{acquiredFor.toLocaleString()}</strong>
          </div>

          <div className="summary-inline">
            <span>Total Costs</span>
            <strong>
              - ₹{totalCosts.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}
            </strong>
          </div>

          <hr />

          <div className="summary-inline total">
            <span>Actual Commission</span>
            <strong>
              ₹
              {actualCommission.toLocaleString(undefined, {
                maximumFractionDigits: 0,
              })}
            </strong>
          </div>
        </div>
      );
    })()
  ) : (
    <div className="section-card">
      <h2>Fulfilment</h2>
      <p>Record actual rent and fulfil property</p>
      <button className="btn-upgrade" onClick={openModal}>
        Record Actual Rent
      </button>
    </div>
  )}
</div>

        </div>
      )}

      {/* ===================== */}
      {/* 📋 PROPERTY DETAILS TAB */}
      {/* ===================== */}
      {activeTab === "details" && (
        <div className="section-card">
          <h2>Property Details</h2>
          <div className="details-grid">
            {[...property.basicLeft, ...property.basicRight].map((item, i) => (
              <div key={i} className="detail-item">
                <label>{item.label}</label>
                <p>{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================== */}
      {/* 💰 RECORD RENT MODAL */}
      {/* ===================== */}
      {isModalOpen && (
        <div className="modal active">
          <div className="modal-overlay" onClick={closeModal}></div>
          <div className="modal-content modal-fulfilment">
            <button className="modal-close" onClick={closeModal}>
              <i className="fas fa-times"></i>
            </button>
            <h2 className="modal-title">Record Actual Rent</h2>

            <form className="fulfilment-form" onSubmit={handleFulfilmentSubmit}>
              <div className="form-group">
                <label>What rent was the property fulfilled at?</label>
                <div className="rent-input">
                  <span className="rent-prefix">₹</span>
                  <input
                    type="text"
                    placeholder="33,000"
                    value={fulfilledRent}
                    onChange={(e) =>
                      setFulfilledRent(e.target.value.replace(/[^\d,]/g, ""))
                    }
                    required
                  />
                  <span className="rent-suffix">/mo</span>
                </div>
              </div>

              <div className="form-group">
                <label>When was the property fulfilled?</label>
                <div className="date-input">
                  <i className="fa fa-calendar"></i>
                  <input
                    type="date"
                    value={fulfilledDate}
                    onChange={(e) => setFulfilledDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  Mark as Fulfilled
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== */}
      {/* 🔔 TOAST NOTIFICATION */}
      {/* ===================== */}
      {toast && (
        <div className={`toast toast-${toast.type} show`}>
          <i
            className={`fas fa-${
              toast.type === "success" ? "check-circle" : "exclamation-circle"
            }`}
          ></i>
          <span>{toast.msg}</span>
        </div>
      )}
    </PageLayout>
  );
}


