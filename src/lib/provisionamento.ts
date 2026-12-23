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

export interface MacInfo {
  entrada: string;
  formatado: string; // AA:BB:CC:DD:EE:FF
  vendor: string | null;
  status: "ok" | "parcial" | "invalido";
}

// Analisa um MAC (ou OUI) colado em qualquer formato e identifica o fabricante.
// Aceita a partir de 6 hex (OUI); com 12 é um MAC completo.
export function analisarMac(valor: string): MacInfo {
  const entrada = valor.trim();
  const hex = entrada.replace(/[^0-9a-fA-F]/g, "").toUpperCase();
  const formatado = (hex.match(/.{1,2}/g) ?? []).join(":");
  if (hex.length < 6)
    return { entrada, formatado, vendor: null, status: "invalido" };
  const vendor = OUIS[hex.slice(0, 6)] ?? "não identificado";
  return {
    entrada,
    formatado,
    vendor,
    status: hex.length >= 12 ? "ok" : "parcial",
  };
}

export interface Dica {
  ok: boolean;
  texto: string;
}

function dicaSinal(valor: string): Dica | null {
  const n = parseFloat(valor);
  if (valor === "" || isNaN(n)) return null;
  if (n > -8)
    return { ok: false, texto: `${n} dBm — muito alto (ideal entre -8 e -25)` };
  if (n >= -25) return { ok: true, texto: `${n} dBm — sinal bom` };
  if (n >= -28)
    return { ok: true, texto: `${n} dBm — margem baixa, ficar de olho` };
  return { ok: false, texto: `${n} dBm — fora da faixa (abaixo de -28)` };
}

function dicaVendor(valor: string): Dica | null {
  const v = vendorPorMac(valor);
  if (!v) return null;
  return { ok: v !== "não identificado", texto: `vendor: ${v}` };
}

// Extrai o número do sinal de um texto colado, ex.: "Receive power(dBm)  -23.09" -> "-23.09"
export function extrairSinal(texto: string): string {
  const m = texto.match(/-?\d+(?:\.\d+)?/);
  return m ? m[0] : "";
}

const IGNORAR_NOMES = ["de", "do", "da", "das", "dos", "e"];
const semAcento = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Gera o PPPoE no padrão do provedor: "primeiro.segundo␣␣␣␣␣primeiro+patrimônio".
// As duas partes (usuário e senha) ficam separadas por espaços, prontas para copiar.
export function gerarPppoe(cliente: string, patrimonio: string): string {
  if (!cliente || !patrimonio) return "";
  let nome = cliente;
  if (nome.includes("-")) {
    const partes = nome.split("-");
    if (partes[0].trim() === "" || /^\d+$/.test(partes[0].trim())) {
      nome = partes.slice(1).join("-").trim();
    }
  }
  const nomes = nome
    .split(" ")
    .filter((n) => n.trim() !== "" && !IGNORAR_NOMES.includes(n.toLowerCase()));
  if (nomes.length === 0) return "";
  const primeiro = semAcento(nomes[0]).toLowerCase();
  const segundo =
    nomes.length >= 2 ? semAcento(nomes[1]).toLowerCase() : primeiro;
  return `${primeiro}.${segundo}     ${primeiro}${patrimonio}`;
}

// Quando o PPPoE já existe no banco: acrescenta uma letra ao usuário para diferenciar.
export function variarPppoe(pppoe: string): string {
  const [usuario = "", senha = ""] = pppoe.split("     ");
  const letra = "abcdefghijklmnopqrstuvwxyz"[Math.floor(Math.random() * 26)];
  return `${usuario.toLowerCase()}${letra}     ${senha}`;
}

// Cores padrão de fibra (EIA/TIA) — informação pública, não confidencial.
export const FIBRA_CORES = [
  "Azul",
  "Laranja",
  "Verde",
  "Marrom",
  "Cinza",
  "Branco",
  "Vermelho",
  "Preto",
  "Amarelo",
  "Violeta",
  "Rosa",
  "Aqua",
];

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
  // "maiusc": padroniza em CAIXA ALTA ao digitar. "sinal": aceita colar o texto
  // do equipamento (ex.: "Receive power(dBm) -23.09") e extrai só o número.
  normalizar?: "maiusc" | "sinal";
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
  // Serviços com UI própria (ex.: Verificação de CTO) têm formulário dedicado.
  custom?: boolean;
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
  normalizar: "maiusc" as const,
};
const tec = {
  key: "technician",
  label: "Técnico",
  tipo: "text" as const,
  obrig: true,
  placeholder: "Ex.: Téc. 07",
  normalizar: "maiusc" as const,
};
const codigo = {
  key: "code",
  label: "Código",
  tipo: "text" as const,
  obrig: true,
  placeholder: "Ex.: 4567",
  normalizar: "maiusc" as const,
};
const fhtt = {
  key: "fhtt",
  label: "Serial / FHTT da ONU",
  tipo: "text" as const,
  obrig: true,
  placeholder: "Ex.: FHTT0000AAAA",
  dica: dicaVendor,
  normalizar: "maiusc" as const,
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
        label: "Patrimônio do roteador",
        tipo: "text",
        obrig: true,
        placeholder: "Ex.: 102030 (gera o PPPoE)",
        normalizar: "maiusc",
      },
      topologia,
      wifi,
      {
        key: "cto",
        label: "CTO",
        tipo: "text",
        obrig: true,
        placeholder: "Ex.: CTO-07 / P3",
        normalizar: "maiusc",
      },
      oltCampo,
      {
        key: "pppoe",
        label: "PPPoE (gerado automaticamente — usuário␣␣senha)",
        tipo: "text",
        obrig: true,
        placeholder: "Preencha Cliente e Patrimônio",
      },
      {
        key: "signalStrength",
        label: "Sinal da ONU (dBm)",
        tipo: "text",
        obrig: true,
        placeholder: "Cole a linha do equipamento ou digite -21",
        dica: dicaSinal,
        normalizar: "sinal",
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
    custom: true,
    campos: [],
    gerar: () => "",
  },
  {
    id: "mac-lookup",
    label: "Consulta de Fabricante por MAC",
    tipoAtivacao: "consulta",
    tituloRegistro: () => "Consulta de MAC",
    custom: true,
    campos: [],
    gerar: () => "",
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

// ---------- Verificação de CTO (formulário dedicado) ----------

export interface PortaCto {
  nome: string;
  cancelado: boolean;
  semCodigo: boolean;
}
export interface FibraCto {
  cor: string;
  nome: string;
  cancelado: boolean;
  semCodigo: boolean;
}
export interface CtoEstado {
  technician: string;
  olt: string;
  cto: string;
  referencePoint: string;
  streetAddress: string;
  oltVendor: "Huawei" | "Fiberhome" | "";
  frame: string;
  slot: string;
  pon: string;
  modo: "conectorizada" | "fusionada";
  qtdPortas: 8 | 16;
  portas: PortaCto[];
  foraPon: string;
  fibras: FibraCto[];
}

export function ctoEstadoInicial(): CtoEstado {
  return {
    technician: "",
    olt: "",
    cto: "",
    referencePoint: "",
    streetAddress: "",
    oltVendor: "",
    frame: "",
    slot: "",
    pon: "",
    modo: "conectorizada",
    qtdPortas: 8,
    portas: Array.from({ length: 8 }, () => ({
      nome: "",
      cancelado: false,
      semCodigo: false,
    })),
    fibras: [],
    foraPon: "",
  };
}

const flags = (base: string, cancelado: boolean, semCodigo: boolean) =>
  [
    cancelado ? "Validar porta com o responsável" : "",
    base,
    semCodigo ? "SEM CÓDIGO" : "",
  ]
    .filter(Boolean)
    .join(" - ");

export function gerarCto(e: CtoEstado): string {
  const linhas: (string | null)[] = [
    `VERIFICAÇÃO CTO ${e.modo.toUpperCase()} REALIZADA COM SUCESSO!`,
    `TECNICO - ${e.technician}`,
    `OLT - ${e.olt}`,
    `CTO - ${e.cto}`,
    e.streetAddress ? `RUA - ${e.streetAddress}` : null,
    e.referencePoint ? `PONTO DE REFERENCIA - ${e.referencePoint}` : null,
    e.oltVendor ? `FABRICANTE - ${e.oltVendor}` : null,
    e.oltVendor === "Huawei" && e.frame ? `FRAME - ${e.frame}` : null,
    e.slot || e.pon ? `SLOT - ${e.slot}   PON - ${e.pon}` : null,
  ];

  if (e.modo === "conectorizada") {
    linhas.push("", "PORTAS:");
    e.portas.forEach((p, i) => {
      const corpo = flags(p.nome.trim(), p.cancelado, p.semCodigo);
      linhas.push(`${i + 1} - ${corpo || "LIVRE"}`);
    });
    if (e.foraPon.trim()) linhas.push(`FORA NA PON - ${e.foraPon.trim()}`);
  } else {
    linhas.push("", "FUSÃO DE FIBRAS:");
    e.fibras.forEach((f, idx) => {
      const iguaisAntes =
        e.fibras.slice(0, idx).filter((x) => x.cor === f.cor).length + 1;
      const corLabel = iguaisAntes > 1 ? `${f.cor} ${iguaisAntes}` : f.cor;
      const base = f.nome.trim() ? `${corLabel} - ${f.nome.trim()}` : corLabel;
      linhas.push(flags(base, f.cancelado, f.semCodigo));
    });
  }

  return linhas.filter((l) => l !== null).join("\n");
}
