// Motor de provisionamento do AtivaPilot.
// Cada serviço define seus campos e uma função que gera o texto pronto para copiar.
//
// DADOS NEUTROS: as OLTs, o prefixo de marca e o SIP aqui são FICTÍCIOS e
// configuráveis. Numa instância privada, troque pelos valores reais do provedor
// (nunca comite valores reais no repositório público).

export const MARCA = "PROVEDOR"; // prefixo das redes WiFi (ex.: PROVEDOR_1234_2G)
export const SIP_SERVER = "sip.exemplo.local"; // servidor SIP (fictício)

export interface OLTOption {
  name: string;
  vendor: string;
  type: string;
}

// OLTs fictícias (nomes neutros). Substituir na instância privada.
export const OLT_OPTIONS: OLTOption[] = [
  { name: "OLT-CENTRO-01", vendor: "Huawei", type: "GPON" },
  { name: "OLT-NORTE-01", vendor: "Fiberhome", type: "EPON" },
  { name: "OLT-SUL-01", vendor: "Fiberhome", type: "GPON" },
  { name: "OLT-LESTE-01", vendor: "Huawei", type: "GPON" },
  { name: "OLT-OESTE-01", vendor: "ZTE", type: "GPON" },
  { name: "OLT-LAB-01", vendor: "Datacom", type: "GPON" },
];

export const TOPOLOGIAS = ["ONU + ROTEADOR", "SWITCH", "ONT"];

export const TIPOS_CTO = ["conectorizada", "fusionada"];

export const TIPOS_TROCA = [
  { v: "fhtt", label: "Só FHTT" },
  { v: "patrimony", label: "Só patrimônio" },
  { v: "fhtt-patrimony", label: "FHTT + patrimônio" },
];

// OUIs públicos (IEEE) de alguns fabricantes, para identificar o vendor pelo MAC.
const OUIS: Record<string, string> = {
  "00259E": "Huawei",
  "485754": "Fiberhome",
  "001415": "Fiberhome",
  "0015EB": "ZTE",
  "4CAC0A": "ZTE",
  "70A8E3": "Huawei",
  "00236C": "Intelbras",
  D0D94F: "Datacom",
};

export function vendorPorMac(valor: string): string | null {
  const hex = valor.replace(/[^0-9a-fA-F]/g, "").toUpperCase();
  if (hex.length < 12) return null; // só tenta quando parece um MAC completo
  return OUIS[hex.slice(0, 6)] ?? "não identificado";
}

export interface Dica {
  ok: boolean;
  texto: string;
}

function dicaSinal(valor: string): Dica | null {
  const n = parseFloat(valor);
  if (!valor || isNaN(n)) return null;
  const ok = n <= -8 && n >= -28;
  return {
    ok,
    texto: ok ? "sinal dentro da faixa" : "sinal fora da faixa (-8 a -28 dBm)",
  };
}

function dicaVendor(valor: string): Dica | null {
  const v = vendorPorMac(valor);
  if (!v) return null;
  return { ok: v !== "não identificado", texto: `vendor: ${v}` };
}

export type TipoCampo = "text" | "number" | "date" | "textarea" | "select";

export interface Campo {
  key: string;
  label: string;
  tipo: TipoCampo;
  obrig?: boolean;
  opcoes?: string[];
  placeholder?: string;
  mostrarSe?: (d: Dados) => boolean;
  dica?: (valor: string) => Dica | null;
}

export type Dados = Record<string, string>;

export interface Servico {
  id: string;
  label: string;
  campos: Campo[];
  gerar: (d: Dados) => string;
  // Para o fluxo único: como registrar no painel.
  tipoAtivacao: string;
  tituloRegistro: (d: Dados) => string;
}

const g = (d: Dados, k: string) => d[k] ?? "";

function redesONT(d: Dados): string {
  const base = (g(d, "code").split("-")[0] || g(d, "code")).trim();
  return [
    `SENHA WIFI - ${g(d, "wifiPassword")}`,
    `REDE 2.4GHz - ${MARCA}_${base}_2G`,
    `REDE 5GHz - ${MARCA}_${base}_5G`,
  ].join("\n");
}

const nome = {
  key: "client",
  label: "Cliente",
  tipo: "text" as const,
  obrig: true,
  placeholder: "Ex.: Cliente Fictício 123",
};
const tec = {
  key: "technician",
  label: "Técnico",
  tipo: "text" as const,
  obrig: true,
  placeholder: "Ex.: Téc. 07",
};
const codigo = {
  key: "code",
  label: "Código",
  tipo: "text" as const,
  obrig: true,
  placeholder: "Ex.: 4567",
};
const fhtt = {
  key: "fhtt",
  label: "Serial / FHTT da ONU",
  tipo: "text" as const,
  obrig: true,
  placeholder: "Ex.: FHTT0000AAAA",
  dica: dicaVendor,
};
const oltCampo = {
  key: "olt",
  label: "OLT",
  tipo: "select" as const,
  obrig: true,
  opcoes: OLT_OPTIONS.map(
    (o) => `${o.name} (${o.vendor}${o.type ? " · " + o.type : ""})`,
  ),
};
const topologia = {
  key: "topology",
  label: "Topologia",
  tipo: "select" as const,
  obrig: true,
  opcoes: TOPOLOGIAS,
};
const wifi = {
  key: "wifiPassword",
  label: "Senha WiFi",
  tipo: "text" as const,
  obrig: true,
  mostrarSe: (d: Dados) => g(d, "topology") === "ONT",
};

export const SERVICOS: Servico[] = [
  {
    id: "internet-activation",
    label: "Ativação de Internet",
    tipoAtivacao: "internet_residencial",
    tituloRegistro: (d) => g(d, "client"),
    campos: [
      nome,
      tec,
      codigo,
      fhtt,
      {
        key: "patrimony",
        label: "Patrimônio",
        tipo: "text",
        placeholder: "opcional",
      },
      topologia,
      wifi,
      {
        key: "cto",
        label: "CTO",
        tipo: "text",
        obrig: true,
        placeholder: "Ex.: CTO-07 / P3",
      },
      oltCampo,
      { key: "pppoe", label: "PPPoE", tipo: "text", obrig: true },
      {
        key: "signalStrength",
        label: "Sinal da ONU (dBm)",
        tipo: "number",
        obrig: true,
        placeholder: "Ex.: -21",
        dica: dicaSinal,
      },
    ],
    gerar: (d) =>
      [
        "ATIVAÇÃO INTERNET REALIZADA COM SUCESSO!",
        `CLIENTE - ${g(d, "client")}`,
        `TECNICO - ${g(d, "technician")}`,
        `CÓDIGO - ${g(d, "code")}`,
        `FHTT - ${g(d, "fhtt")}`,
        g(d, "patrimony") ? `PATRIMONIO - ${g(d, "patrimony")}` : null,
        `TOPOLOGIA - ${g(d, "topology")}`,
        g(d, "topology") === "ONT" ? redesONT(d) : null,
        `CTO - ${g(d, "cto")}`,
        `OLT - ${g(d, "olt")}`,
        `PPPOE - ${g(d, "pppoe")}`,
        `SINAL ONU - ${g(d, "signalStrength")}`,
      ]
        .filter(Boolean)
        .join("\n"),
  },
  {
    id: "telephony-activation",
    label: "Ativação de Telefonia",
    tipoAtivacao: "telefonia",
    tituloRegistro: (d) => g(d, "phoneNumber") || "Telefonia",
    campos: [
      {
        key: "phoneNumber",
        label: "Número atribuído",
        tipo: "text",
        obrig: true,
        placeholder: "Ex.: 0000-0000",
      },
      { key: "sipPassword", label: "Senha SIP", tipo: "text", obrig: true },
      {
        key: "indexValue",
        label: "Index",
        tipo: "text",
        placeholder: "opcional",
      },
      { key: "sipIp", label: "IP", tipo: "text", placeholder: "opcional" },
    ],
    gerar: (d) =>
      [
        "ATIVAÇÃO DE TELEFONIA REALIZADA COM SUCESSO!",
        `NUMERO ATRIBUIDO - ${g(d, "phoneNumber")}`,
        `SENHA SIP - ${g(d, "sipPassword")}`,
        `SIPSERVER - sip:${g(d, "phoneNumber")}@${SIP_SERVER}`,
        g(d, "indexValue") ? `INDEX - ${g(d, "indexValue")}` : null,
        g(d, "sipIp") ? `IP - ${g(d, "sipIp")}` : null,
      ]
        .filter(Boolean)
        .join("\n"),
  },
  {
    id: "datacom",
    label: "Datacom",
    tipoAtivacao: "internet_soho",
    tituloRegistro: (d) => g(d, "client"),
    campos: [
      nome,
      { key: "snNumber", label: "SN", tipo: "text", obrig: true },
      { key: "datacomUsername", label: "Usuário", tipo: "text", obrig: true },
      { key: "datacomPassword", label: "Senha", tipo: "text", obrig: true },
      {
        key: "patrimony",
        label: "Patrimônio",
        tipo: "text",
        placeholder: "opcional",
      },
      { key: "pppoe", label: "PPPoE", tipo: "text", obrig: true },
      { key: "location", label: "Local", tipo: "text" },
      { key: "fiber", label: "Fibra", tipo: "text" },
      {
        key: "managementIP",
        label: "IP de gerência",
        tipo: "text",
        placeholder: "Ex.: 203.0.113.10",
      },
      { key: "wifiPassword", label: "Senha WiFi", tipo: "text" },
    ],
    gerar: (d) =>
      [
        "DATACOM REALIZADA COM SUCESSO!",
        `Nome Cliente - ${g(d, "client")}`,
        `SN: ${g(d, "snNumber")}`,
        `UserName: ${g(d, "datacomUsername")}`,
        `Password: ${g(d, "datacomPassword")}`,
        g(d, "patrimony") ? `Patrimonio: ${g(d, "patrimony")}` : null,
        `PPPOE - ${g(d, "pppoe")}`,
        g(d, "location") ? `Local - ${g(d, "location")}` : null,
        g(d, "fiber") ? `Fibra - ${g(d, "fiber")}` : null,
        g(d, "managementIP")
          ? `IP DE GERENCIA - ${g(d, "managementIP")}`
          : null,
        g(d, "wifiPassword") ? `SENHA WIFI - ${g(d, "wifiPassword")}` : null,
      ]
        .filter(Boolean)
        .join("\n"),
  },
  {
    id: "cto-verification",
    label: "Verificação de CTO",
    tipoAtivacao: "suporte_rede",
    tituloRegistro: (d) => `CTO ${g(d, "cto")}`,
    campos: [
      tec,
      oltCampo,
      { key: "cto", label: "CTO", tipo: "text", obrig: true },
      {
        key: "ctoType",
        label: "Tipo de CTO",
        tipo: "select",
        obrig: true,
        opcoes: TIPOS_CTO,
      },
      { key: "streetAddress", label: "Rua", tipo: "text" },
      { key: "referencePoint", label: "Ponto de referência", tipo: "text" },
      { key: "slot", label: "Slot", tipo: "text" },
      { key: "pon", label: "PON", tipo: "text" },
      {
        key: "ports",
        label: "Portas (conectorizada)",
        tipo: "textarea",
        placeholder: "1 - cliente\n2 - livre\n...",
        mostrarSe: (d) => g(d, "ctoType") === "conectorizada",
      },
      {
        key: "fusion",
        label: "Fusão de fibras (fusionada)",
        tipo: "textarea",
        placeholder: "Azul - ...\nLaranja - ...",
        mostrarSe: (d) => g(d, "ctoType") === "fusionada",
      },
    ],
    gerar: (d) =>
      [
        `VERIFICAÇÃO CTO ${g(d, "ctoType").toUpperCase()} REALIZADA COM SUCESSO!`,
        `TECNICO - ${g(d, "technician")}`,
        `OLT - ${g(d, "olt")}`,
        `CTO - ${g(d, "cto")}`,
        g(d, "streetAddress") ? `RUA - ${g(d, "streetAddress")}` : null,
        g(d, "referencePoint")
          ? `PONTO DE REFERENCIA - ${g(d, "referencePoint")}`
          : null,
        `SLOT - ${g(d, "slot")}   PON - ${g(d, "pon")}`,
        g(d, "ctoType") === "conectorizada" && g(d, "ports")
          ? `\nPORTAS:\n${g(d, "ports")}`
          : null,
        g(d, "ctoType") === "fusionada" && g(d, "fusion")
          ? `\nFUSÃO DE FIBRAS:\n${g(d, "fusion")}`
          : null,
      ]
        .filter(Boolean)
        .join("\n"),
  },
  {
    id: "equipment-change",
    label: "Troca de equipamento",
    tipoAtivacao: "os",
    tituloRegistro: (d) => g(d, "client"),
    campos: [
      nome,
      tec,
      codigo,
      {
        key: "changeType",
        label: "O que trocou",
        tipo: "select",
        obrig: true,
        opcoes: TIPOS_TROCA.map((t) => t.label),
      },
      {
        key: "fhtt",
        label: "FHTT antigo",
        tipo: "text",
        mostrarSe: (d) => g(d, "changeType") !== "Só patrimônio",
        dica: dicaVendor,
      },
      {
        key: "fhttNew",
        label: "FHTT novo",
        tipo: "text",
        mostrarSe: (d) => g(d, "changeType") !== "Só patrimônio",
        dica: dicaVendor,
      },
      {
        key: "patrimony",
        label: "Patrimônio",
        tipo: "text",
        mostrarSe: (d) => g(d, "changeType") !== "Só FHTT",
      },
      topologia,
      oltCampo,
      wifi,
    ],
    gerar: (d) =>
      [
        "MUDANÇA DE EQUIPAMENTO REALIZADA COM SUCESSO!",
        `CLIENTE - ${g(d, "client")}`,
        `TECNICO - ${g(d, "technician")}`,
        `CÓDIGO - ${g(d, "code")}`,
        g(d, "changeType") !== "Só patrimônio"
          ? `FHTT ANTIGO - ${g(d, "fhtt")}`
          : null,
        g(d, "changeType") !== "Só patrimônio"
          ? `FHTT NOVO - ${g(d, "fhttNew")}`
          : null,
        g(d, "changeType") !== "Só FHTT"
          ? `PATRIMONIO - ${g(d, "patrimony")}`
          : null,
        `TOPOLOGIA - ${g(d, "topology")}`,
        `OLT - ${g(d, "olt")}`,
        g(d, "topology") === "ONT" ? redesONT(d) : null,
      ]
        .filter(Boolean)
        .join("\n"),
  },
  {
    id: "server-migration",
    label: "Migração de servidor",
    tipoAtivacao: "migracao",
    tituloRegistro: (d) => g(d, "client"),
    campos: [
      nome,
      tec,
      codigo,
      fhtt,
      { key: "cto", label: "CTO", tipo: "text", obrig: true },
      oltCampo,
    ],
    gerar: (d) =>
      [
        "MIGRAÇÃO REALIZADA COM SUCESSO!",
        `CLIENTE - ${g(d, "client")}`,
        `TECNICO - ${g(d, "technician")}`,
        `CÓDIGO - ${g(d, "code")}`,
        `FHTT - ${g(d, "fhtt")}`,
        `CTO - ${g(d, "cto")}`,
        `OLT - ${g(d, "olt")}`,
      ].join("\n"),
  },
  {
    id: "ownership-change",
    label: "Troca de titularidade",
    tipoAtivacao: "os",
    tituloRegistro: (d) => g(d, "newHolder") || g(d, "client"),
    campos: [
      { key: "client", label: "Antigo titular", tipo: "text", obrig: true },
      { key: "pppoeOwner", label: "PPPoE", tipo: "text", obrig: true },
      { key: "called", label: "Chamado", tipo: "text", obrig: true },
      { key: "openBy", label: "Aberto por", tipo: "text" },
      { key: "newHolder", label: "Novo titular", tipo: "text", obrig: true },
      { key: "identity", label: "CPF / CNPJ", tipo: "text" },
      fhtt,
    ],
    gerar: (d) =>
      [
        "TROCA DE TITULARIDADE REALIZADA COM SUCESSO!",
        `ANTIGO TITULAR - ${g(d, "client")}`,
        `PPPoE - ${g(d, "pppoeOwner")}`,
        `CHAMADO - ${g(d, "called")}`,
        g(d, "openBy") ? `ABERTO POR - ${g(d, "openBy")}` : null,
        `NOVO TITULAR - ${g(d, "newHolder")}`,
        g(d, "identity") ? `CPF | CNPJ - ${g(d, "identity")}` : null,
        `FHTT - ${g(d, "fhtt")}`,
      ]
        .filter(Boolean)
        .join("\n"),
  },
  {
    id: "address-change",
    label: "Mudança de endereço",
    tipoAtivacao: "os",
    tituloRegistro: (d) => g(d, "client"),
    campos: [
      nome,
      tec,
      fhtt,
      {
        key: "patrimony",
        label: "Patrimônio",
        tipo: "text",
        placeholder: "opcional",
      },
      topologia,
      oltCampo,
      { key: "cto", label: "Nova CTO", tipo: "text", obrig: true },
    ],
    gerar: (d) =>
      [
        "MUDANÇA DE ENDEREÇO REALIZADA COM SUCESSO!",
        `CLIENTE - ${g(d, "client")}`,
        `TECNICO - ${g(d, "technician")}`,
        `FHTT - ${g(d, "fhtt")}`,
        g(d, "patrimony") ? `PATRIMÔNIO - ${g(d, "patrimony")}` : null,
        `TOPOLOGIA - ${g(d, "topology")}`,
        `OLT - ${g(d, "olt")}`,
        `NOVA CTO - ${g(d, "cto")}`,
      ]
        .filter(Boolean)
        .join("\n"),
  },
];
