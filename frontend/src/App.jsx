import "./App.css";
import { Route, Routes } from 'react-router-dom'
import Homepage from "./Pages/Homepage";
import Dashboard from "./Pages/Dashboard";
import ClientPage from "./Pages/ClientPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Homepage />}/>
      <Route path="/dashboard" element={<Dashboard />}/>
      <Route path="/clients/:id" element={<ClientPage />}/>
    </Routes>
  )
}

export default App;
