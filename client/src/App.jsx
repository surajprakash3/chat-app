import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Chat from "./pages/Chat";
import { SocketProvider } from "./context/SocketContext";

function App() {
  const isAuthenticated = !!localStorage.getItem("token");

  return (
    <SocketProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/chat" element={isAuthenticated ? <Chat /> : <Navigate to="/login" />} />
          <Route path="/" element={<Navigate to="/chat" />} />
        </Routes>
      </Router>
    </SocketProvider>
  );
}

export default App;
