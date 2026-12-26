import { createRoot } from "react-dom/client";
import "../styles.css";
import { HelpfulFlowStudio } from "./HelpfulFlowStudio.js";

document.body.style.margin = "0";
const root = document.getElementById("demo");
if (root) createRoot(root).render(<HelpfulFlowStudio />);
