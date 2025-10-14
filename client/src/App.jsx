// src/App.jsx
import { useState } from "react";
import Login from "./Login";
import Chat from "./Chat";

function App() {
  const [usuario, setUsuario] = useState(null);

  return (
    <div>
      {!usuario ? (
        <Login setUsuario={setUsuario} />
      ) : (
        <Chat usuario={usuario} setUsuario={setUsuario} />
      )}
    </div>
  );
}

export default App;
