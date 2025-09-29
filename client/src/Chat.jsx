import { useState, useEffect, useRef } from "react";
import { supabase } from "./supabaseClient";

const getColor = (email) => {
  let hash = 0;
  for (let i = 0; i < email.length; i++) hash = email.charCodeAt(i) + ((hash << 5) - hash);
  const color = Math.floor((Math.abs(Math.sin(hash) * 16777215)) % 16777215);
  return "#" + color.toString(16).padStart(6, "0");
};

const getAvatar = (email) => email.charAt(0).toUpperCase();

export default function Chat({ usuario, setUsuario }) {
  const [mensaje, setMensaje] = useState("");
  const [mensajes, setMensajes] = useState([]);
  const [usuariosOnline, setUsuariosOnline] = useState([]);
  const [escribiendo, setEscribiendo] = useState(false);
  const scrollRef = useRef(null);
  const audioRef = useRef(new Audio("https://www.myinstants.com/media/sounds/notification.mp3"));
  const notifRef = useRef(null);

  // ===================== Heartbeat y usuarios online =====================
  const actualizarOnline = async () => {
    await supabase
      .from("online_users")
      .upsert({ id: usuario.id, email: usuario.email, last_seen: new Date() });
  };

  useEffect(() => {
    // Cargar mensajes iniciales
    const cargarDatos = async () => {
      const { data } = await supabase.from("mensajes").select("*").order("fecha", { ascending: true });
      setMensajes(data || []);

      const tiempoLimite = new Date(Date.now() - 20000).toISOString();
      const { data: online } = await supabase
        .from("online_users")
        .select("*")
        .gt("last_seen", tiempoLimite);
      setUsuariosOnline(online || []);
    };
    cargarDatos();

    // Actualizar heartbeat cada 10s
    actualizarOnline();
    const intervalHeartbeat = setInterval(actualizarOnline, 10000);

    // Filtrar usuarios offline cada 15s
    const intervalFiltrar = setInterval(async () => {
      const tiempoLimite = new Date(Date.now() - 20000).toISOString();
      const { data } = await supabase
        .from("online_users")
        .select("*")
        .gt("last_seen", tiempoLimite);
      setUsuariosOnline(data || []);
    }, 15000);

    return () => {
      clearInterval(intervalHeartbeat);
      clearInterval(intervalFiltrar);
    };
  }, [usuario.id, usuario.email]);

  // ===================== Realtime =====================
  useEffect(() => {
    // Canal Realtime mensajes
    const canalMensajes = supabase
      .channel("canal-mensajes")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "mensajes" }, (payload) => {
        setMensajes((prev) => [...prev, payload.new]);
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
        if (payload.new.email !== usuario.email) audioRef.current.play().catch(() => {});
      })
      .subscribe();

    // Canal Realtime usuarios (nuevos usuarios)
    const canalUsuarios = supabase
      .channel("canal-usuarios")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "online_users" }, (payload) => {
        setUsuariosOnline((prev) => [...prev, payload.new]);
        showNotif(`${payload.new.email} se ha conectado`);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(canalMensajes);
      supabase.removeChannel(canalUsuarios);
    };
  }, [usuario.email]);

  // ===================== Notificación flotante =====================
  const showNotif = (msg) => {
    if (!notifRef.current) return;
    notifRef.current.textContent = msg;
    notifRef.current.style.opacity = 1;
    setTimeout(() => { notifRef.current.style.opacity = 0; }, 3000);
  };

  // ===================== Escribiendo =====================
  useEffect(() => {
    if (!mensaje) return setEscribiendo(false);
    setEscribiendo(true);
    const timeout = setTimeout(() => setEscribiendo(false), 1000);
    return () => clearTimeout(timeout);
  }, [mensaje]);

  // ===================== Funciones =====================
  const enviar = async () => {
    if (!mensaje) return;
    await supabase.from("mensajes").insert([
      { usuario_id: usuario.id, email: usuario.email, mensaje, color: getColor(usuario.email) }
    ]);
    setMensaje("");
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUsuario(null);
  };

  const limpiarChat = async () => {
    if (!window.confirm("¿Seguro que quieres limpiar todo el chat?")) return;
    await supabase.from("mensajes").delete().neq("id", 0);
    setMensajes([]);
  };

  // ===================== Render =====================
  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'Segoe UI', sans-serif" }}>

      {/* Lateral usuarios online */}
      <div style={{ width: "200px", background: "#333", color: "white", padding: "10px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <h3>Online</h3>
        {usuariosOnline.map(u => (
          <div key={u.id} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "25px", height: "25px", borderRadius: "50%", backgroundColor: getColor(u.email), textAlign: "center", lineHeight: "25px", fontWeight: "bold" }}>
              {getAvatar(u.email)}
            </div>
            <span>{u.email}</span>
          </div>
        ))}
      </div>

      {/* Chat principal */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#4CAF50", color: "white", padding: "15px 20px", fontWeight: "bold", fontSize: "1.3rem" }}>
          <span>💬 Chat en Tiempo Real</span>
          <div>
            <button onClick={limpiarChat} style={{ marginRight: "10px", background: "#f0ad4e", border: "none", padding: "8px 15px", borderRadius: "8px", color: "white", cursor: "pointer", fontWeight: "bold" }}>Limpiar</button>
            <button onClick={logout} style={{ background: "#ff6b81", border: "none", padding: "8px 15px", borderRadius: "8px", color: "white", cursor: "pointer", fontWeight: "bold" }}>Logout</button>
          </div>
        </div>

        {/* Mensajes */}
        <div style={{ flex: 1, padding: "20px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "15px", background: "#f5f5f5" }}>
          {mensajes.map((m) => (
            <div key={m.id} style={{ display: "flex", flexDirection: m.email === usuario.email ? "row-reverse" : "row", alignItems: "flex-end", gap: "10px", marginBottom: "10px" }}>
              <div style={{ width: "40px", height: "40px", borderRadius: "50%", backgroundColor: m.color, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: "bold", fontSize: "1.2rem" }}>
                {getAvatar(m.email)}
              </div>
              <div style={{ backgroundColor: m.color, color: "white", padding: "12px 18px", borderRadius: "20px", maxWidth: "70%" }}>
                {m.mensaje}
                <div style={{ fontSize: "0.65rem", opacity: 0.7, marginTop: "5px", textAlign: "right" }}>
                  {new Date(m.fecha).toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))}
          <div ref={scrollRef}></div>
        </div>

        {escribiendo && <div style={{ textAlign: "left", padding: "5px 20px", color: "#555", fontStyle: "italic" }}>✍️ {usuario.email} está escribiendo...</div>}

        {/* Input */}
        <div style={{ display: "flex", padding: "15px", gap: "10px", background: "#eee" }}>
          <input
            placeholder="Escribe un mensaje... 😄"
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && enviar()}
            style={{ flex: 1, padding: "12px 15px", borderRadius: "15px", border: "1px solid #ccc", fontSize: "1rem" }}
          />
          <button onClick={enviar} style={{ padding: "12px 25px", borderRadius: "15px", border: "none", background: "#ff6b81", color: "white", fontWeight: "bold", fontSize: "1rem", cursor: "pointer" }}>
            Enviar
          </button>
        </div>
      </div>

      {/* Notificación flotante */}
      <div ref={notifRef} style={{
        position: "fixed", top: "20px", right: "20px", background: "#4CAF50", color: "white",
        padding: "10px 20px", borderRadius: "10px", opacity: 0, transition: "opacity 0.5s"
      }}></div>
    </div>
  );
}
