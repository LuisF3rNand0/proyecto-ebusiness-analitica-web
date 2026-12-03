"use client";

import { useState } from "react";

type LogoutButtonProps = {
  isAdmin?: boolean;
  className?: string;
};

export function LogoutButton({ isAdmin = false, className = "" }: LogoutButtonProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    setPending(true);
    setError("");
    try {
      if (isAdmin) {
        const response = await fetch("/api/admin/login", { method: "DELETE" });
        if (!response.ok) throw new Error("No se pudo cerrar la sesión de administrador.");
      }
      localStorage.removeItem("nexo-demo-session");
      window.location.assign("/");
    } catch (logoutError) {
      setError(logoutError instanceof Error ? logoutError.message : "No se pudo cerrar la sesión.");
      setPending(false);
    }
  }

  return <span className="logout-control">
    <button type="button" className={className} onClick={() => void logout()} disabled={pending}>
      {pending ? "Saliendo…" : "Cerrar sesión"}
    </button>
    {error && <span className="logout-error" role="alert">{error}</span>}
  </span>;
}
