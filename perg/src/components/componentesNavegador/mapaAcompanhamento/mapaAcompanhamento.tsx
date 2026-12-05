
import { useEffect, useMemo } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

export interface MapaAcompanhamentoProps {
  posicaoEntregador: {
    latitude: number;
    longitude: number;
  } | null;

  destino: {
    latitude: number;
    longitude: number;
  } | null;

  nomeEntregador?: string | null;
  enderecoDestino?: string;
}

const iconeEntregador = L.divIcon({
  className: "",
  html: `
    <div style="
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: #003b3e;
      border: 3px solid #03bfb5;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(0, 16, 17, 0.3);
      font-size: 18px;
    ">🛵</div>
  `,
  iconSize: [38, 38],
  iconAnchor: [19, 19],
});

const iconeDestino = L.divIcon({
  className: "",
  html: `
    <div style="
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: #e53935;
      border: 3px solid #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
      color: #ffffff;
      font-weight: 700;
      font-size: 14px;
    ">📍</div>
  `,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

interface AjustarEnquadramentoProps {
  pontos: [number, number][];
}

function AjustarEnquadramento({
  pontos,
}: AjustarEnquadramentoProps) {
  const map = useMap();

  useEffect(() => {
    if (pontos.length === 0) return;

    if (pontos.length === 1) {
      map.setView(pontos[0], 15);
      return;
    }

    const bounds = L.latLngBounds(pontos);

    map.fitBounds(bounds, {
      padding: [48, 48],
      maxZoom: 16,
    });
  }, [map, pontos]);

  return null;
}

export default function MapaAcompanhamento({
  posicaoEntregador,
  destino,
  nomeEntregador,
  enderecoDestino,
}: MapaAcompanhamentoProps) {
  const pontoEntregador: [number, number] | null =
    posicaoEntregador
      ? [
          posicaoEntregador.latitude,
          posicaoEntregador.longitude,
        ]
      : null;

  const pontoDestino: [number, number] | null =
    destino
      ? [destino.latitude, destino.longitude]
      : null;

  const pontos = useMemo<[number, number][]>(
    () => [
      ...(pontoEntregador ? [pontoEntregador] : []),
      ...(pontoDestino ? [pontoDestino] : []),
    ],
    [
      posicaoEntregador?.latitude,
      posicaoEntregador?.longitude,
      destino?.latitude,
      destino?.longitude,
    ]
  );

  const centroInicial: [number, number] =
    pontoEntregador ??
    pontoDestino ??
    [-23.5614, -46.6559];

  return (
    <MapContainer
      center={centroInicial}
      zoom={15}
      style={{
        width: "100%",
        height: "100%",
        minHeight: "390px",
      }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />

      <AjustarEnquadramento pontos={pontos} />

      {pontoEntregador && (
        <Marker
          position={pontoEntregador}
          icon={iconeEntregador}
        >
          <Popup>
            <strong>
              {nomeEntregador || "Entregador"}
            </strong>

            <br />

            Em deslocamento até o destino.
          </Popup>
        </Marker>
      )}

      {pontoDestino && (
        <Marker
          position={pontoDestino}
          icon={iconeDestino}
        >
          <Popup>
            <strong>Destino da entrega</strong>

            <br />

            {enderecoDestino || "Endereço cadastrado"}
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
