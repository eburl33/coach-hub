import "./styles/app.css";
import { Route, Routes, useLocation } from "react-router-dom";

import BackgroundLayout from "./layouts/BackgroundLayout";
import Homepage from "./pages/Homepage";
import Dashboard from "./pages/Dashboard";
import ClientDetailPage from "./pages/ClientDetailPage";
import SignIn from "./pages/LogInPage";
import AllClientsPage from "./pages/AllClientsPage";
import TrainerHubPreview from "./pages/TrainerHubPreview";

function App() {
  const location = useLocation();
  const isLogin = location.pathname === "/login";

  return (
    <BackgroundLayout>
      <main className={isLogin ? "loginPageSurfaceCard" : "surfaceCard"}>
        <Routes>
          <Route path="/login" element={<SignIn />} />
          <Route path="/" element={<Homepage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/clients" element={<AllClientsPage />} />
          <Route path="/clients/:id" element={<ClientDetailPage />} />
          {/* Future iteration: Trainer Hub */}
          <Route path="/trainers/:id" element={<TrainerHubPreview />} />
        </Routes>
      </main>
    </BackgroundLayout>
  );
}

export default App;
