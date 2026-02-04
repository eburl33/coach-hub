import "./styles/app.css";
import { Route, Routes, useLocation, Navigate } from "react-router-dom";

import BackgroundLayout from "./layouts/BackgroundLayout";
import Homepage from "./Pages/Homepage";
import Dashboard from "./Pages/Dashboard";
import ClientDetailPage from "./Pages/ClientDetailPage";
import SignIn from "./Pages/LoginPage";
import AllClientsPage from "./Pages/AllClientsPage";
import CommandCenter from "./Pages/CommandCenter";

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
          {/* Future iteration: Command Center*/}
          <Route path="/command-center" element={<CommandCenter />} />
        </Routes>
      </main>
    </BackgroundLayout>
  );
}

export default App;
