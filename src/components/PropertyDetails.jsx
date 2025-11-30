import { useNavigate } from "react-router-dom";

const navigate = useNavigate();

const handleMarkAsAcquired = () => {
  sessionStorage.setItem("acquisitionData", JSON.stringify({ status: "Acquired" }));
  navigate("/acquired");
};
