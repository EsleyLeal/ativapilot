import { useState } from "react";
import { analisarMac } from "../lib/provisionamento";

// Consulta rápida de fabricante por MAC — fica sempre visível no Ativar,
// pois os analistas usam o tempo todo. Um MAC por vez, resultado na hora.
export function ConsultaMac() {
  const [mac, setMac] = useState("");
  const info = mac.trim() ? analisarMac(mac) : null;

  return (
    <div className="mb-5 border border-rule bg-panel px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-display text-[13px] font-bold">
          Fabricante por MAC
        </span>
        <input
          className="w-60 border border-rule bg-paper px-3 py-1.5 text-center text-[13px] text-ink outline-none focus:border-pine"
          value={mac}
          onChange={(e) => setMac(e.target.value)}
          placeholder="Ex: 00:1A:2B:XX:XX:XX"
        />
        <button
          type="button"
          onClick={() => setMac("")}
          className="border border-ink px-3 py-1.5 font-display text-[12px] font-bold hover:bg-ink hover:text-paper"
        >
          Limpar
        </button>

        {info && (
          <span className="flex items-center gap-2 text-[13px]">
            {info.status === "invalido" ? (
              <span className="font-display text-[12px] font-bold text-coral">
                MAC inválido
              </span>
            ) : (
              <>
                <span className="text-ink2">→</span>
                <span
                  className={`px-2 py-0.5 font-display text-[12px] font-bold ${
                    info.vendor === "não identificado"
                      ? "bg-rule text-ink2"
                      : "bg-pine text-paper"
                  }`}
                >
                  {info.vendor}
                </span>
                {info.status === "parcial" && (
                  <span className="text-[11px] text-amber-d">
                    OUI ok · MAC incompleto
                  </span>
                )}
              </>
            )}
          </span>
        )}
      </div>
    </div>
  );
}
