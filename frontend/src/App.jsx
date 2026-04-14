import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import SkillGap from "./pages/SkillGap";
import Compare from "./pages/Compare";

export default function App() {
  return (
    <Router>
      <Navbar />
      <div style={{ background: "#f8fafc", minHeight: "100vh" }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/skill-gap" element={<SkillGap />} />
          <Route path="/compare" element={<Compare />} />
        </Routes>
      </div>
    </Router>
  );
}
