import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import AdminComponent from "./components/AdminComponent";
import Dashboard from "./components/Dashboard";

import "./App.css";

const App = () => {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Scott Logic's World Cup 2026 Sweepstake</h1>
      </header>
      <BrowserRouter>
        <Routes>
          <Route path="/admin" element={<AdminComponent />} />
          <Route path="/" element={<Dashboard />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
};

export default App;
