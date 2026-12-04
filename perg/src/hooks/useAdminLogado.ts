"use client";
import { useEffect, useState } from "react";
import { api } from "@/services/api";
import type { Administrador } from "@/@types/admin";

export function useAdminLogado() {
  const [admin, setAdmin] = useState<Administrador | null>(null);

  useEffect(() => {
    let ativo = true;
    api
      .get<Administrador>("/api/backoffice/eu")
      .then((dados) => {
        if (ativo) setAdmin(dados);
      })
      .catch(() => {
      });
    return () => {
      ativo = false;
    };
  }, []);

  return admin;
}