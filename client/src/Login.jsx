import { useState } from "react";
import { supabaseUsers } from "./supabaseClient";

export default function Login({ setUsuario }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState("");

  // ===== LOGIN =====
  const login = async () => {
    setError("");
    if (!email || !password) return setError("Completa todos los campos");

    const { data, error } = await supabaseUsers.auth.signInWithPassword({
      email,
      password,
    });

    if (error) return setError("Error: " + error.message);

    const user = data.user || data.session?.user;
    if (!user) return setError("No se pudo obtener el usuario");

    setUsuario({
      id: user.id,
      email: user.email,
      username: user.user_metadata?.username || user.email.split("@")[0],
    });

    alert(`👋 Bienvenido ${user.user_metadata?.username || user.email.split("@")[0]}`);
  };

  // ===== SIGNUP =====
  const signup = async () => {
    setError("");
    if (!email || !password || !username) return setError("Completa todos los campos");

    const { data, error } = await supabaseUsers.auth.signUp({
      email,
      password,
      options: { data: { username } },
    });

    if (error) return setError("Error: " + error.message);

    alert("✅ Usuario registrado correctamente. Ahora inicia sesión.");
    setIsRegistering(false);
    setEmail("");
    setPassword("");
    setUsername("");
  };

  return (
    <div style={containerStyle}>
      <div style={boxStyle}>
        <h2 style={{ marginBottom: "20px", color: "#7C3AED" }}>💬 Chat</h2>

        {isRegistering && (
          <input
            type="text"
            placeholder="Nombre de usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={inputStyle}
          />
        )}

        <input
          type="email"
          placeholder="Correo electrónico"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />

        <div style={{ marginTop: "15px" }}>
          {isRegistering ? (
            <>
              <button onClick={signup} style={btnStyle("#7C3AED")}>
                Registrarse
              </button>
              <button onClick={() => setIsRegistering(false)} style={btnStyle("#10B981")}>
                Ya tengo cuenta
              </button>
            </>
          ) : (
            <>
              <button onClick={login} style={btnStyle("#10B981")}>
                Ingresar
              </button>
              <button onClick={() => setIsRegistering(true)} style={btnStyle("#7C3AED")}>
                Crear cuenta
              </button>
            </>
          )}
        </div>

        {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}
      </div>
    </div>
  );
}

const containerStyle = {
  padding: "40px",
  textAlign: "center",
  fontFamily: "Poppins, sans-serif",
  background: "linear-gradient(135deg, #D8B4FE, #FBCFE8)",
  height: "100vh",
};

const boxStyle = {
  background: "white",
  borderRadius: "16px",
  boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
  display: "inline-block",
  padding: "40px",
  marginTop: "100px",
  width: "320px",
};

const inputStyle = {
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid #ddd",
  margin: "5px",
  width: "90%",
  fontSize: "15px",
};

const btnStyle = (color) => ({
  padding: "10px 15px",
  borderRadius: "8px",
  backgroundColor: color,
  color: "white",
  border: "none",
  margin: "5px",
  cursor: "pointer",
});
