// Medidor em forma de bússola: a agulha aponta o % da meta.
// Arco de semicírculo para cima (sweep-flag=1, conferido por render).

export function Gauge({ value, label }: { value: number; label: string }) {
  const v = Math.max(0, Math.min(1, value));
  const r = 84;
  const comprimento = Math.PI * r; // ~263.9
  const preenchido = Math.round(v * comprimento);

  // Ponto da ponta da agulha (esquerda = 0%, direita = 100%).
  const t = ((180 - 180 * v) * Math.PI) / 180;
  const nx = 100 + 76 * Math.cos(t);
  const ny = 100 - 76 * Math.sin(t);

  return (
    <div className="text-center">
      <svg viewBox="0 0 200 114" width="100%" aria-hidden="true">
        <path
          d="M16 100 A84 84 0 0 1 184 100"
          fill="none"
          stroke="#dcd8cc"
          strokeWidth="14"
        />
        <path
          d="M16 100 A84 84 0 0 1 184 100"
          fill="none"
          stroke="#0b6b55"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${preenchido} 400`}
        />
        <g stroke="#b7b2a4" strokeWidth="2">
          <line x1="16" y1="100" x2="26" y2="100" />
          <line x1="100" y1="16" x2="100" y2="26" />
          <line x1="184" y1="100" x2="174" y2="100" />
        </g>
        <line
          x1="100"
          y1="100"
          x2={nx.toFixed(1)}
          y2={ny.toFixed(1)}
          stroke="#d9462c"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="100" cy="100" r="6" fill="#1b1a17" />
      </svg>
      <div className="-mt-2.5 font-display text-4xl font-black leading-none">
        {Math.round(v * 100)}%
        <small className="mt-1 block font-sans text-xs font-semibold text-ink2">
          {label}
        </small>
      </div>
    </div>
  );
}
