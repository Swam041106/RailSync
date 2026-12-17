import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import Schedule from "./pages/Schedule";
import Critical from "./pages/Critical";
import Replanning from "./pages/Replanning";
import AddRequest from "./pages/AddRequest";
import Gantt from "./pages/Gantt";

function App() {

  return (

    <BrowserRouter>

      <div className="app-container">

        <Sidebar />

        <main className="main-content">

          <Routes>

            <Route
              path="/"
              element={<Dashboard />}
            />
            <Route
              path="/add-request"
              element={<AddRequest />}
            />
            <Route
              path="/schedule"
              element={<Schedule />}
            />

            <Route
              path="/critical"
              element={<Critical />}
            />

            <Route
              path="/replanning"
              element={<Replanning />}
            />
            <Route
              path="/gantt"
              element={<Gantt />}
            />
            

          </Routes>

        </main>

      </div>

    </BrowserRouter>

  );

}

export default App;
