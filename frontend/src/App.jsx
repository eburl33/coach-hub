import "./App.css";
import { Route, Routes } from 'react-router-dom'
import Homepage from "./Homepage";
import Dashboard from "./Dashboard";
import ClientPage from "./ClientPage";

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
