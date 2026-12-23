# AtivaPilot — ideias / roadmap

Ideias de funcionalidade anotadas para evoluir o projeto. Marque: ideia, em andamento ou feito.

## Visualizador de MACs (identificar fabricante) — FEITO (2026-12-23)

Ferramenta rápida para o analista descobrir o **fabricante de um equipamento pelo MAC** (ou serial),
sem sair do AtivaPilot.

- **Entrada:** colar um ou vários MACs (um por linha), em qualquer formato (`00:25:9e:...`, `00259E...`, com `-` ou `.`).
- **Saída:** por MAC — fabricante identificado pelo **OUI** (3 primeiros octetos, tabela pública IEEE),
  MAC normalizado, e marca de inválido/incompleto. Resultado copiável.
- **Reaproveita** o que já existe: `vendorPorMac()` e o mapa `OUIS` em `src/lib/provisionamento.ts`.
- **Onde:** barra fixa no topo do "Ativar" (fora do seletor), input único + Limpar — os analistas usam o tempo todo.
- **Evoluções:** tabela OUI maior (carregar de um arquivo/JSON em vez do mapa enxuto), cor/ícone por
  fabricante, e cruzar com a ativação (avisar se o vendor do MAC não bate com a OLT escolhida).
- **Sem dado interno:** só OUI público e exemplos fictícios.

## Outras (backlog curto)
- Exportar as ativações do mês em CSV/Excel (já previsto no conceito).
- Checagem de unicidade de PPPoE no banco antes de salvar (hoje só a variação manual).
