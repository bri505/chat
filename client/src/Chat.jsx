import { useState, useEffect, useRef } from "react";
import { supabaseMessages, supabaseUsers } from "./supabaseClient";
import "./Chat.css";

export default function Chat({ usuario, setUsuario }) {
  const [mensaje, setMensaje] = useState("");
  const [mensajes, setMensajes] = useState([]);
  const [usuariosOnline, setUsuariosOnline] = useState([]);
  const [escribiendo, setEscribiendo] = useState([]);
  const mensajesEndRef = useRef();

  // ================== Cargar mensajes ==================
  const cargarMensajes = async () => {
    const { data, error } = await supabaseMessages
      .from("mensajes")
      .select("*")
      .order("fecha", { ascending: true });
    if (!error) setMensajes(data);
  };

  // ================== Cargar usuarios online ==================
  const cargarUsuariosOnline = async () => {
    const { data, error } = await supabaseUsers.from("online_users").select("*");
    if (!error) setUsuariosOnline(data.map((u) => u.username));
  };

  // ================== Efectos iniciales ==================
  useEffect(() => {
    cargarMensajes();
    cargarUsuariosOnline();

    // Suscripción a nuevos mensajes
    const mensajesSub = supabaseMessages
      .channel("mensajes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "mensajes" },
        (payload) => {
          setMensajes((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    // Suscripción a cambios en typing
    const typingSub = supabaseUsers
      .channel("typing")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "typing" },
        (payload) => {
          const data = payload.new || payload.old;
          if (data.username !== usuario.username) {
            if (data.escribiendo) {
              setEscribiendo((prev) => [...new Set([...prev, data.username])]);
            } else {
              setEscribiendo((prev) => prev.filter((u) => u !== data.username));
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabaseMessages.removeChannel(mensajesSub);
      supabaseUsers.removeChannel(typingSub);
    };
  }, []);

  // ================== Scroll automático ==================
  useEffect(() => {
    mensajesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes]);

  // ================== Enviar mensaje ==================
  const enviarMensaje = async () => {
    if (!mensaje.trim()) return;

    await supabaseMessages.from("mensajes").insert([
      { usuario: usuario.username, contenido: mensaje, fecha: new Date() },
    ]);

    setMensaje("");

    // Actualizar typing a false
    await supabaseUsers.from("typing").upsert([
      { username: usuario.username, escribiendo: false, updated_at: new Date() },
    ]);
  };

  // ================== Cambiar typing ==================
  const handleTyping = async (e) => {
    setMensaje(e.target.value);

    await supabaseUsers.from("typing").upsert([
      { username: usuario.username, escribiendo: e.target.value.length > 0, updated_at: new Date() },
    ]);
  };

  // ================== Cerrar sesión ==================
  const cerrarSesion = async () => {
    await supabaseUsers.auth.signOut();
    setUsuario(null);
  };

  return (
    <div className="chat-container">
      {/* Sidebar */}
      <div className="sidebar">
        <h3>Usuarios Online</h3>
        {usuariosOnline.map((u) => (
          <div key={u} className="user-item">
            {u === usuario.username ? <strong>{u} (Tú)</strong> : u}
          </div>
        ))}
        <button onClick={cerrarSesion} className="btn btn-red">
          Cerrar sesión
        </button>
      </div>

      {/* Chat principal */}
      <div className="chat-main">
        <div className="mensajes">
          {mensajes.map((m) => {
            const esYo = m.usuario === usuario.username;
            return (
              <div
                key={m.id}
                className={`mensaje ${esYo ? "yo" : "otro"}`}
              >
                {!esYo && <strong>{m.usuario}: </strong>}
                {m.contenido}
              </div>
            );
          })}
          <div ref={mensajesEndRef}></div>
        </div>

        {escribiendo.length > 0 && (
          <p className="typing">
            {escribiendo.join(", ")} {escribiendo.length === 1 ? "está" : "están"} escribiendo...
          </p>
        )}

        <div className="input-container">
          <input
            type="text"
            value={mensaje}
            onChange={handleTyping}
            placeholder="Escribe un mensaje..."
            onKeyDown={(e) => e.key === "Enter" && enviarMensaje()}
          />
          <button onClick={enviarMensaje} className="btn btn-purple">
            Enviar
          </button>
        </div>
      </div>
    </div>
  );
}
