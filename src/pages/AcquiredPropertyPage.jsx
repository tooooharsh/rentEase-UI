import React, { useEffect, useState } from "react";
import "../styles/acquired.css";
import { useParams, useNavigate } from "react-router-dom";
import { properties } from "../data/properties";
import PageLayout from "../components/PageLayout";

export default function AcquiredPropertyPage() {
  const [upgradeItems, setUpgradeItems] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [showUpgradeSummary, setShowUpgradeSummary] = useState(false);
  const [recommendedLevel, setRecommendedLevel] = useState("L5");
  const [data, setData] = useState(
    JSON.parse(sessionStorage.getItem("acquisitionData")).property
  );
  const [budget, setBudget] = useState(() => {
    var expectedRentRange = data.upgrades.filter(
      (u) => u.targetLevel === "L5"
    )[0].expectedRentRange;

    return {
      min: expectedRentRange.min - data.acquiredFor,
      max: expectedRentRange.max - data.acquiredFor,
    };
  });

  const navigate = useNavigate();
  const { id } = useParams();

  // ✅ Load acquired property
  useEffect(() => {
    const acquired = sessionStorage.getItem("acquisitionData");
    if (acquired) {
      const parsed = JSON.parse(acquired);
      if (parsed.property) {
        setData(parsed.property);
        return;
      }
    }

    if (id) {
      const found = properties.find((p) => p.id === parseInt(id));
      if (found) setData(found);
      else navigate("/404");
    }
  }, [id, navigate]);

  useEffect(() => {
    const storedItems = sessionStorage.getItem("upgradeItems");
    if (storedItems) {
      const parsed = JSON.parse(storedItems);
      const upgradeSubmitted = sessionStorage.getItem("upgradeSubmitted");

      if (upgradeSubmitted === "true") {
        setUpgradeItems(parsed);
        setShowUpgradeSummary(true);
      } else {
        setUpgradeItems([]);
        setShowUpgradeSummary(false);
      }
    } else {
      setShowUpgradeSummary(false);
    }
  }, []);

  // Handlers
  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const addNewItem = () =>
    setUpgradeItems([
      ...upgradeItems,
      { name: "", life: "", fixedCost: "", monthlyCost: "" },
    ]);

  const handleFurnishingUpgrade = () => {
    const upgradePayload = {
      property: data,
      acquiredFor: data.acquiredFor || 0,
      furnishingLevel: data.furnishingLevel,
      expectedRentRange: data.upgrades.find(
        (u) => u.targetLevel === recommendedLevel
      )?.expectedRentRange || { min: 0, max: 0 },
      totalFixedCost,
      totalMonthlyCost,
      brokerage: 1500,
      upgradeItems: upgradeItems,
      newFurnishingLevel: recommendedLevel,
    };

    sessionStorage.setItem(
      "furnishingUpgradedData",
      JSON.stringify(upgradePayload)
    );
    sessionStorage.setItem("furnishingUpgraded", "true");

    navigate(`/upgraded/${data.id}`);
  };

  const handleInputChange = (index, field, value) => {
    const updated = [...upgradeItems];
    updated[index][field] = value;

    const life = parseFloat(updated[index].life) || 0;
    const fixed = parseFloat(updated[index].fixedCost) || 0;
    updated[index].monthlyCost =
      life > 0 && fixed > 0 ? (fixed / (life * 12)).toFixed(2) : "";

    setUpgradeItems(updated);
  };

  const deleteRow = (index) => {
    const updated = [...upgradeItems];
    updated.splice(index, 1);
    setUpgradeItems(updated);
  };

  const totalFixedCost = upgradeItems.reduce(
    (sum, item) => sum + (parseFloat(item.fixedCost) || 0),
    0
  );
  const totalMonthlyCost = upgradeItems.reduce(
    (sum, item) => sum + (parseFloat(item.monthlyCost) || 0),
    0
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const validItems = upgradeItems.filter(
      (i) => i.name && i.fixedCost && i.life
    );
    if (validItems.length === 0) {
      showToast("Please add at least one valid item.", "error");
      return;
    }
    sessionStorage.setItem("upgradeItems", JSON.stringify(validItems));
    setUpgradeItems(validItems);
    setShowUpgradeSummary(true);
    showToast("Property upgrade recorded successfully!", "success");
    closeModal();
  };

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 1500);
  };

  return (
    <PageLayout title={data.title}>
      {/* Info Bar */}
      <section className="property-info-bar">
        <div className="info-section">
          <label>Acquired At</label>
          <div>
            <span className="price">₹{data.acquiredFor}</span>
            <span className="price-period"> /mo</span>
          </div>
        </div>

        <div className="info-section">
          <label>Furnishing Level</label>
          <div className="furnishing-level">{data.furnishingLevel}</div>
        </div>
      </section>

      <div className="two-column-layout">
        {/* LEFT: Furnishing Tab */}
        <div className="left-column">
          <div className="furnishing-tab">
            <h2>Furnishing Upgrade Options</h2>

            {data.upgrades.map((upgrade, idx) => {
              const isRecommended = upgrade.targetLevel === recommendedLevel;
              return (
                <div
                  key={idx}
                  className={`upgrade-option ${
                    isRecommended ? "recommended" : ""
                  }`}
                  onClick={() => {
                    setRecommendedLevel(upgrade.targetLevel);
                    setBudget({
                      min: upgrade.expectedRentRange.min - data.acquiredFor,
                      max: upgrade.expectedRentRange.max - data.acquiredFor,
                    });
                  }}
                >
                  <div className="option-header">
                    <h3>Furnish to {upgrade.targetLevel}</h3>
                    {/* {isRecommended && (
                          <span className="badge-recommended">Recommended</span>
                        )} */}
                  </div>

                  <div className="option-details">
                    <div className="detail-line">
                      <span>Maximum Budget</span>
                      <strong>
                        ₹{upgrade.expectedRentRange.min - data.acquiredFor}– ₹
                        {upgrade.expectedRentRange.max - data.acquiredFor}
                      </strong>
                    </div>
                    <div className="detail-line">
                      <span>Expected Rent Range</span>
                      <strong className="violet">
                        ₹{upgrade.expectedRentRange.min.toLocaleString()}– ₹
                        {upgrade.expectedRentRange.max.toLocaleString()}
                      </strong>
                    </div>
                  </div>

                  {upgrade.items?.length > 0 && (
                    <div className="existing-items">
                      <p className="items-title">Existing Furnishing</p>
                      <div className="items-grid">
                        {upgrade.items.map((item, i) => (
                          <span key={i} className={`item-chip ${item.type}`}>
                            {item.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="right-column">
          {!showUpgradeSummary ? (
            <>
              {/* Default View */}
              <div className="action-card">
                <h2>Furnish and Upgrade Property to {recommendedLevel}</h2>
                <p>
                  Transform this property with premium furnishing to{" "}
                  {recommendedLevel} standard
                </p>
                <button className="btn-upgrade" onClick={openModal}>
                  <i className="fas fa-arrow-up"></i> Record Upgrade
                </button>
              </div>

              {upgradeItems.length > 0 && (
                <div className="summary-section-detailed">
                  <div className="summary-left">
                    <div className="summary-title">Item Summary</div>
                    <div className="summary-count">
                      {upgradeItems.length} Items
                    </div>
                  </div>
                  <div className="summary-right">
                    <div className="summary-row">
                      <span>Total Fixed Cost</span>
                      <strong>₹{totalFixedCost.toLocaleString()}</strong>
                    </div>
                    <div className="summary-row">
                      <span>Total Monthly Cost</span>
                      <strong>₹{totalMonthlyCost.toLocaleString()}</strong>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {/* ✅ UPGRADE SUMMARY VIEW */}
              <div className="upgrade-summary-card">
                <div className="summary-header">
                  <p>
                    Mark property as upgraded to {recommendedLevel} to proceed
                  </p>
                  <button
                    className="btn-primary"
                    onClick={handleFurnishingUpgrade}
                  >
                    Mark as Furnishing Upgraded
                  </button>
                </div>
              </div>

              {/* ✅ Upgrade Summary */}
              <div className="summary-block">
                <h3>Upgrade Summary</h3>
                <div className="summary-grid">
                  <div>
                    <p>Maximum Budget</p>
                    <strong>
                      ₹{budget.min}– ₹{budget.max}
                    </strong>
                  </div>
                  <div>
                    <p>Upgrade Summary: {upgradeItems.length} Items</p>
                    <p>Total Fixed Cost: ₹{totalFixedCost.toLocaleString()}</p>
                    <p>
                      Total Monthly Cost: ₹{totalMonthlyCost.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* ✅ 1️⃣ Remaining Budget */}
                <div className="remaining">
                  <p>Remaining Budget</p>
                  <strong>
                    ₹{(budget.min - totalMonthlyCost).toFixed(0)} - ₹
                    {(budget.max - totalMonthlyCost).toFixed(0)}
                  </strong>
                </div>
              </div>

              {/* ✅ 2️⃣ Expected Rent */}
              <div className="summary-block">
                <h3>Expected Rent</h3>
                {(() => {
                  const minExpected = data.upgrades.filter(
                    (upgrade) => upgrade.targetLevel === recommendedLevel
                  )[0].expectedRentRange.min;
                  const maxExpected = data.upgrades.filter(
                    (upgrade) => upgrade.targetLevel === recommendedLevel
                  )[0].expectedRentRange.max;
                  const acquiredRent = data.acquisition.rent || 0;

                  return (
                    <>
                      <p>
                        With current furnishing upgrades, expected rent is
                        between{" "}
                        <strong>
                          ₹{Number(minExpected).toLocaleString()} - ₹
                          {Number(maxExpected).toLocaleString()}
                        </strong>
                      </p>
                      <small>
                        Increase by up to ₹
                        {(maxExpected - acquiredRent).toLocaleString()} with
                        more upgrades in the similar level
                      </small>
                    </>
                  );
                })()}
              </div>

              {/* ✅ 3️⃣ Expected RentEase Commission */}
              <div className="summary-block">
                <h3>Expected RentEase Commission</h3>
                {(() => {
                  return (
                    <strong>
                      ₹{(budget.min - totalMonthlyCost).toFixed(0)} - ₹
                      {(budget.max - totalMonthlyCost).toFixed(0)}
                    </strong>
                  );
                })()}
              </div>

              <div className="summary-block">
                <h3>Upgrade Details</h3>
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
              </div>

              <div className="summary-block">
                <h3>Similar Properties at {recommendedLevel} Furnishing</h3>
                {data.similar.slice(0, 2).map((s) => (
                  <div key={s.id} className="property-item">
                    <h4>{s.title}</h4>
                    <div className="property-price">{s.rent}</div>
                    <div className="highlights">
                      {s.tags.map((t, i) => (
                        <span key={i} className="badge">
                          {t}
                        </span>
                      ))}
                    </div>
                    <button
                      className="btn-secondary"
                      onClick={() => navigate(`/property/${s.id}`)}
                    >
                      View Details
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      {isModalOpen && (
        <div className="modal active">
          <div className="modal-overlay" onClick={closeModal}></div>
          <div className="modal-content modal-wide scrollable-modal">
            <button className="modal-close" onClick={closeModal}>
              <i className="fas fa-times"></i>
            </button>
            <h2 className="modal-title">Record Furnishing Upgrade</h2>
            <p className="modal-subtitle">Add details for upgraded items</p>

            <form className="upgrade-form" onSubmit={handleSubmit}>
              <div className="items-table-container">
                <table className="items-table">
                  <thead>
                    <tr>
                      <th>Item Name</th>
                      <th>Item Life (yrs)</th>
                      <th>Fixed Cost (₹)</th>
                      <th>Monthly Cost (₹)</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {upgradeItems.map((item, i) => (
                      <tr key={i} className="item-row">
                        <td>
                          <input
                            type="text"
                            value={item.name}
                            placeholder="Item Name"
                            onChange={(e) =>
                              handleInputChange(i, "name", e.target.value)
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            value={item.life}
                            placeholder="0"
                            onChange={(e) =>
                              handleInputChange(i, "life", e.target.value)
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            value={item.fixedCost}
                            placeholder="0"
                            onChange={(e) =>
                              handleInputChange(i, "fixedCost", e.target.value)
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            value={item.monthlyCost}
                            placeholder="₹0.00"
                            readOnly
                          />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="row-menu-btn"
                            onClick={() => deleteRow(i)}
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <button
                  type="button"
                  className="add-another-btn"
                  onClick={addNewItem}
                >
                  <i className="fas fa-plus"></i> Add Another
                </button>
              </div>

              {/* ✅ Summary section inside modal */}
              <div className="summary-section-detailed">
                <div className="summary-left">
                  <div className="summary-title">Item Summary</div>
                  <div className="summary-count">
                    {upgradeItems.length} Items
                  </div>
                </div>
                <div className="summary-right">
                  <div className="summary-row">
                    <span>Total Fixed Cost</span>
                    <strong>₹{totalFixedCost.toLocaleString()}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Total Monthly Cost</span>
                    <strong>₹{totalMonthlyCost.toLocaleString()}</strong>
                  </div>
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
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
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
