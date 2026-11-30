import type { ConfiguracaoEmpresa } from "@/@types/empresa";
import type { TipoVeiculo } from "@/@types/painel";

// Configurações > Entregadores: tipos de veículo que a loja aceita na roteirização.
// Bike não tem opção própria e fica sempre liberada. Sem a configuração carregada, libera tudo.
export function veiculoAceito(tipo: TipoVeiculo, empresa: ConfiguracaoEmpresa | null): boolean {
  if (!empresa) return true;
  switch (tipo) {
    case "Moto":
      return empresa.usaMoto;
    case "Carro":
      return empresa.usaCarro;
    case "Van":
    case "Caminhao":
      return empresa.usaVanCaminhao;
    default:
      return true;
  }
}
