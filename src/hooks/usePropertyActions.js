import { useState } from "react";

export default function usePropertyActions() {
  const [isAcquired, setAcquired] = useState(false);

  const markAsAcquired = (data) => {
    setAcquired(true);
    alert(`Property acquired at ₹${data.rentAmount}/mo on ${data.formattedDate}`);
  };

  return { isAcquired, markAsAcquired };
}
