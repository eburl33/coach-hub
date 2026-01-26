import "./App.css";
import { Route, Routes } from "react-router-dom";

import BackgroundLayout from "./components/BackgroundLayout";

import Homepage from "./Pages/Homepage";
import Dashboard from "./Pages/Dashboard";
import ClientDetailPage from "./Pages/ClientDetailPage";

function App() {
  return (
    <BackgroundLayout>
      <main className="surfaceCard">
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/clients/:id" element={<ClientDetailPage />} />
        </Routes>
      </main>
    </BackgroundLayout>
  );
}

export default App;
