import { useState } from "react";
import { supabase } from "./supabaseClient";

export default function Login({ setUsuario }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = async () => {
    setError("");
    if (!email || !password) return setError("Completa todos los campos");

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    else setUsuario({ email: data.user.email, id: data.user.id });
  };

  const signup = async () => {
    setError("");
    if (!email || !password) return setError("Completa todos los campos");

    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) setError(error.message);
    else alert("Usuario registrado. Verifica tu email.");
  };

  return (
    <div style={{ padding: "40px", textAlign: "center", fontFamily: "Arial, sans-serif" }}>
      <h2 style={{ marginBottom: "20px" }}>💬 Chat </h2>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ padding: "10px", borderRadius: "8px", margin: "5px", width: "250px" }}
      />
      <input
        type="password"
        placeholder="Contraseña"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ padding: "10px", borderRadius: "8px", margin: "5px", width: "250px" }}
      />
      <div style={{ marginTop: "10px" }}>
        <button onClick={login} style={{ padding: "10px 15px", borderRadius: "8px", backgroundColor: "#4CAF50", color: "white", border: "none", marginRight: "5px" }}>
          Ingresar
        </button>
        <button onClick={signup} style={{ padding: "10px 15px", borderRadius: "8px", backgroundColor: "#2196F3", color: "white", border: "none" }}>
          Registrarse
        </button>
      </div>
      {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}
    </div>
  );
}
