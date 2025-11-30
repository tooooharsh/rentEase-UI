import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../styles/property-details.css";
import { properties } from "../data/properties";
import PageLayout from "../components/PageLayout";

export default function PropertyDetailsPage() {
  

  const navigate = useNavigate();

  const [showModal, setShowModal] = useState(false);
  const [rentAmount, setRentAmount] = useState("");
  const [acquisitionDate, setAcquisitionDate] = useState("");

  // Maintain currently selected property (default to first)
  const [currentProperty, setCurrentProperty] = useState(
     properties[0]
  );
  const data = currentProperty;

  // ✅ Combine all furnishing items (existing + new)
  const allFurnishings = data.upgrades
    .flatMap((u) => u.items)
    .reduce((acc, item) => {
      if (!acc.find((i) => i.name === item.name)) acc.push(item);
      return acc;
    }, []);

  // Open modal
  const handleMarkAsAcquired = () => setShowModal(true);

  // Confirm acquisition
  const handleConfirm = (e) => {
    e.preventDefault();

    if (!rentAmount || !acquisitionDate) {
      alert("Please fill all fields before proceeding.");
      return;
    }
    const formattedDate = new Date(acquisitionDate).toLocaleDateString(
      "en-US",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      }
    );

    // ✅ Update acquiredRent in the selected property
    const updatedProperty = {
      ...data,
      acquiredFor: Number(rentAmount),
      acquisition: {
        rent: Number(rentAmount),
        acquisitionDate: formattedDate,
        acquiredBy: "Internal User",
      },
      activeStage: "Acquired",
    };

    console.log("Updated Property:", updatedProperty);

    // ✅ Store the latest acquisition info
    sessionStorage.setItem(
      "acquisitionData",
      JSON.stringify({
        rentAmount,
        date: formattedDate,
        status: "Acquired",
        property: updatedProperty,
      })
    );

    localStorage.setItem("acquiredFor", rentAmount);
    localStorage.setItem("acquiredPropertyId", data.id);
    localStorage.setItem("acquisitionDate", formattedDate);
    sessionStorage.removeItem("upgradeItems");
    sessionStorage.removeItem("upgradeSubmitted");
    sessionStorage.removeItem("furnishingUpgraded");

    setShowModal(false);
    navigate(`/property/${data.id}`);
  };

  // Handle when a similar property is clicked
  const handlePropertySwitch = (selectedId) => {
    const selected = properties.find((p) => p.id === selectedId);
    if (selected) {
      // update local state
      // We intentionally keep currentProperty immutable here (small refactor).
      // If needed we can enable state update via setCurrentProperty.
      setCurrentProperty(selected);

      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <PageLayout title={data.title}>
      {/* Property Header */}
      <section className="property-header">
        <h1 className="property-title">{data.title}</h1>
        <p className="property-date">
          <i className="fa fa-clock"></i> {data.added}
        </p>
      </section>

      {/* Status Progression */}
      <section className="status-progression">
        {data.stages.map((stage, index) => (
          <React.Fragment key={stage}>
            <div
              className={`status-step ${
                stage === data.activeStage ? "completed active" : ""
              } ${
                index < data.stages.indexOf(data.activeStage) ? "completed" : ""
              }`}
            >
              <div className="status-circle">
                {index < data.stages.indexOf(data.activeStage) ? (
                  <i className="fa fa-check"></i>
                ) : (
                  <span className="status-num">{index + 1}</span>
                )}
              </div>
              <span className="status-text">{stage}</span>
            </div>

            {index < data.stages.length - 1 && (
              <div
                className={`status-connector ${
                  index < data.stages.indexOf(data.activeStage)
                    ? "completed"
                    : ""
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </section>

      {/* Property Info Bar */}
      <section className="property-info-bar">
        <div className="info-section">
          <label>Optimal Acquisition Rent</label>
          <div>
            <span className="price">{data.rentRangeText}</span>
            <span className="price-period">/mo</span>
          </div>
          <p className="info-note">
            based on {data.similar.length} similar properties
          </p>
        </div>

        <div className="info-section">
          <label>Furnishing Level</label>
          <div className="furnishing-level">{data.furnishingLevel}</div>
        </div>

        <div className="info-section">
          <label>Property Highlights</label>
          <div className="highlights">
            {data.highlights.map((h, i) => (
              <span key={i} className="badge">
                {h}
              </span>
            ))}
          </div>
        </div>

        <button className="btn-mark-acquired" onClick={handleMarkAsAcquired}>
          Mark as Acquired
        </button>
      </section>

      {/* Two Column Layout */}
      <div className="two-column-layout">
        <div className="left-column">
          {/* Gallery */}
          <section>
            <h2>Property Images</h2>
            <div className="image-grid">
              {data.gallery.map((g, i) => (
                <div key={i} className="image-item">
                  <img src={g} alt={`Property ${i + 1}`} />
                </div>
              ))}
            </div>
          </section>

          {/* Basic Details */}
          <section>
            <h2>Basic Details</h2>
            <div className="details-grid">
              {[...data.basicLeft, ...data.basicRight].map((item, i) => (
                <div key={i} className="detail-item">
                  <label>{item.label}</label>
                  <p>{item.value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Furnishing Details */}
          <section className="furnishing-section">
            <h2>Furnishing Details</h2>
            <div className="furnishing-grid">
              {allFurnishings.map((f, i) => (
                <div key={i} className={`furnishing-item ${f.type}`}>
                  <span className="item-name">{f.name}</span>
                  <strong className="item-type">
                    {f.type === "existing" ? "Existing" : "New"}
                  </strong>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar - Similar Properties */}
        <aside className="similar-properties">
          <h2>Similar Properties in the Area</h2>
          <div className="filter-tags">
            <span className="filter-tag">
              <i className="fa fa-map-marker"></i>
              {data.highlights[data.highlights.length - 1]}
            </span>
            <span className="filter-tag">{data.highlights[0]}</span>
            <span className="filter-tag">{data.rentRangeText}</span>
          </div>

          {data.similar
            .filter((s) => s.id !== data.id)
            .slice(0, 2)
            .map((s) => (
              <div
                key={s.id}
                className="property-card"
                onClick={() => handlePropertySwitch(s.id)}
              >
                <h3>{s.title}</h3>
                <p className="property-price">{s.rent}</p>
                <div className="highlights">
                  {s.tags.map((t, i) => (
                    <span key={i} className="badge">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
        </aside>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal active">
          <div
            className="modal-overlay"
            onClick={() => setShowModal(false)}
          ></div>
          <div className="modal-content">
            <button className="modal-close" onClick={() => setShowModal(false)}>
              <i className="fa fa-times"></i>
            </button>
            <h2 className="modal-title">Mark Property as Acquired</h2>

            <form onSubmit={handleConfirm}>
              <div className="form-group">
                <label>Monthly Rent Amount (₹)</label>
                <div className="input-with-suffix">
                  <input
                    type="number"
                    value={rentAmount}
                    onChange={(e) => setRentAmount(e.target.value)}
                    placeholder="Enter rent amount"
                    min="0"
                    required
                  />
                  <span className="input-suffix">/month</span>
                </div>
              </div>

              <div className="form-group">
                <label>Acquisition Date</label>
                <div className="date-input-wrapper">
                  <i className="fa fa-calendar"></i>
                  <input
                    type="date"
                    value={acquisitionDate}
                    onChange={(e) => setAcquisitionDate(e.target.value)}
                    max={new Date().toISOString().split("T")[0]}
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
