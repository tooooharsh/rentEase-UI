import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import PropertyDetailsPage from "./pages/PropertyDetailsPage";
import AcquiredPropertyPage from "./pages/AcquiredPropertyPage";
import FurnishingUpgradedPage from "./pages/FurnishingUpgradedPage";

function App() {
  return (
    <Router>
      <Routes>
        {/* Stage 1: Property Added with 0 */}
        <Route path="" element={<PropertyDetailsPage />} />
        {/* comepleted Stage 1*/}

        {/* Stage 2: Acquired */}
        <Route path="/property/:id" element={<AcquiredPropertyPage />} />

        {/* Stage 3: Furnishing Upgraded */}
        <Route path="/upgraded/:id" element={<FurnishingUpgradedPage />} />

        {/* Redirect & 404 handling */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
