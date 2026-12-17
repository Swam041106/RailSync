import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./src/components/Sidebar";

import Dashboard from "./src/pages/Dashboard";
import Schedule from "./src/pages/Schedule";
import CriticalRequests from "./src/pages/Critical";
import Replanning from "./src/pages/Replanning";

import "./App.css";

function App() {

  return (

    <BrowserRouter>

      <div className="app-layout">

        <Sidebar />

        <main className="main-content">

          <Routes>

            <Route
              path="/"
              element={<Dashboard />}
            />

            <Route
              path="/schedule"
              element={<Schedule />}
            />

            <Route
              path="/critical"
              element={<CriticalRequests />}
            />

            <Route
              path="/replanning"
              element={<Replanning />}
            />

          </Routes>

        </main>

      </div>

    </BrowserRouter>

  );

}

export default App;