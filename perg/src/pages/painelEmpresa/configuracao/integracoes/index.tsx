import { useEffect, useState } from "react";
import base from "../perfil/perfilConfig.module.css";
import styles from "./integracoesConfig.module.css";
import AbasConfiguracao, { SomenteAdmin } from "@/components/componentesEmpresa/abasConfiguracao/abasConfiguracao";
import CardChavesApi from "@/components/componentesEmpresa/cardChavesApi/cardChavesApi";
import CardWebhooks from "@/components/componentesEmpresa/cardWebhooks/cardWebhooks";
import { integracoesService } from "@/services/integracoesService";
import type { ChaveApi, Webhook } from "@/@types/integracao";

export default function ConfiguracaoIntegracoesPagina() {
  const [chaves, setChaves] = useState<ChaveApi[] | null>(null);
  const [webhooks, setWebhooks] = useState<Webhook[] | null>(null);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const carregarChaves = () =>
    integracoesService.listarChaves().then(setChaves).catch((e) => {
      setChaves([]);
      setErro(`Não foi possível carregar as chaves: ${(e as Error).message}`);
    });

  const carregarWebhooks = () =>
    integracoesService.listarWebhooks().then(setWebhooks).catch((e) => {
      setWebhooks([]);
      setErro(`Não foi possível carregar os webhooks: ${(e as Error).message}`);
    });

  useEffect(() => {
    carregarChaves();
    carregarWebhooks();
  }, []);

  return (
    <main className={base.container}>
      <AbasConfiguracao />
      <SomenteAdmin>
        {aviso && <span role="status" className={styles.aviso}>{aviso}</span>}
        {erro && <span role="alert" className={styles.erro}>{erro}</span>}

        <section className={styles.grade}>
          <CardChavesApi
            chaves={chaves}
            onAlterado={(m) => {
              setAviso(m);
              carregarChaves();
            }}
          />
          <CardWebhooks
            webhooks={webhooks}
            onAlterado={(m) => {
              setAviso(m);
              carregarWebhooks();
            }}
          />
        </section>
      </SomenteAdmin>
    </main>
  );
}
