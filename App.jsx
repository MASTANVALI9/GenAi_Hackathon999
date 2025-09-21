import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./layout";
import HomePage from "./Pages/Home";
import AdvisorPage from "./Pages/Advisor";
import ResultsPage from "./Pages/Results";
import AboutPage from "./Pages/About";

export default function App() {
  if (typeof window !== "undefined") {
    window.BASE44_API_KEY = "e4e49ba9972745e1b17eb87dd36b93ab";
  }
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/Home" replace />} />
          <Route path="/Home" element={<HomePage />} />
          <Route path="/Advisor" element={<AdvisorPage />} />
          <Route path="/Results" element={<ResultsPage />} />
          <Route path="/About" element={<AboutPage />} />
          <Route path="*" element={<Navigate to="/Home" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}


