import React from "react";
import "../styles/property-details.css";

export default function Tabs({ tabs = [], activeStage }) {
  const activeIndex = tabs.findIndex((t) => t === activeStage);

  return (
    <div className="status-progression">
      {tabs.map((tab, i) => {
        const isCompleted = i <= activeIndex;
        const isActive = i === activeIndex;
        const isLast = i === tabs.length - 1;

        return (
          <React.Fragment key={i}>
            {/* Step */}
            <div
              className={`status-step ${isCompleted ? "completed" : ""} ${
                isActive ? "active" : ""
              }`}
            >
              <div
                className={`status-circle ${
                  isCompleted ? "completed" : ""
                } ${isActive ? "active" : ""}`}
              >
                {isCompleted ? <i className="fas fa-check"></i> : i + 1}
              </div>
              <div className="status-text">{tab}</div>
            </div>

            {/* Connector */}
            {!isLast && (
              <div
                className={`status-connector ${
                  i < activeIndex ? "completed" : ""
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
