"use client";
import { useEffect, useState } from "react";
import { carregarTelaEmpresas } from "@/services/empresaAdminService";
import { ErroApi } from "@/services/api";
import type { Empresa, EmpresasResumo } from "@/@types/empresa";

export function useEmpresas() {
  const [resumo, setResumo] = useState<EmpresasResumo | null>(null);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    carregarTelaEmpresas()
      .then((d) => {
        if (!ativo) return;
        setResumo(d.resumo);
        setEmpresas(d.empresas);
      })
      .catch((e) => {
        if (ativo) setErro(e instanceof ErroApi ? e.message : "Erro ao carregar empresas.");
      })
      .finally(() => ativo && setCarregando(false));
    return () => {
      ativo = false;
    };
  }, []);

  return { resumo, empresas, carregando, erro };
}