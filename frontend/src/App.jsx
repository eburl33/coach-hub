import "./App.css";
import { Route, Routes } from "react-router-dom";

import BackgroundLayout from "./layouts/BackgroundLayout";
import Homepage from "./pages/Homepage";
import Dashboard from "./pages/Dashboard";
import ClientDetailPage from "./pages/ClientDetailPage";
import SignIn from "./pages/LogInPage";
import AllClientsPage from "./pages/AllClientsPage";

function App() {
  return (
    <BackgroundLayout>
      <main className="surfaceCard">
        <Routes>
          <Route path="login" element={<SignIn />} />
          <Route path="/" element={<Homepage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/clients" element={<AllClientsPage />} />
          <Route path="/clients/:id" element={<ClientDetailPage />} />
        </Routes>
      </main>
    </BackgroundLayout>
  );
}

export default App;
