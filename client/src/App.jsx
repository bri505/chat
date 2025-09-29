import { useState, useEffect } from "react";
import Chat from "./Chat";
import Login from "./Login";
import { supabase } from "./supabaseClient";

export default function App() {
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setUsuario({ email: data.session.user.email, id: data.session.user.id });
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) setUsuario({ email: session.user.email, id: session.user.id });
      else setUsuario(null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  return usuario ? <Chat usuario={usuario} setUsuario={setUsuario} /> : <Login setUsuario={setUsuario} />;
}
