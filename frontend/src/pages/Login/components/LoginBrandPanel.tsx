import type { ReactNode } from 'react'

const highlights = [
  'Sistema integrado de gestão',
  'Documentos por OCR',
  'Auditoria simplificada',
]

/**
 * Painel institucional da tela de login.
 * Reaproveita a linguagem visual da marca (gradiente roxo + acento amarelo).
 */
export function LoginBrandPanel() {
  return (
    <aside className="bg-sidebar relative hidden overflow-hidden px-10 py-10 text-white lg:flex lg:w-[52%] lg:flex-col lg:justify-between xl:px-14">
      <Decor />

      <div className="relative z-10 flex items-center gap-3">
        <LogoMark />
        <div className="border-l border-white/20 pl-3 text-[10px] leading-[13px] font-medium tracking-[0.8px] text-white/65">
          SISTEMA
          <br />
          INTEGRADO
        </div>
      </div>

      <div className="relative z-10 max-w-xl">
        <p className="text-[11px] leading-4 font-semibold tracking-[2px] text-white/55 uppercase">
          Gestão inteligente
        </p>
        <h1 className="mt-5 text-[44px] leading-[1.08] font-semibold tracking-[-1.8px] xl:text-[56px]">
          Tudo em um
          <br />
          <span className="text-accent">só lugar.</span>
        </h1>
        <p className="mt-6 max-w-md text-[17px] leading-8 text-white/75">
          Organize documentos, imóveis, contratos e finanças com a agilidade da visão
          computacional.
        </p>

        <ul className="mt-10 space-y-4">
          {highlights.map((item) => (
            <li key={item} className="flex items-center gap-3 text-[15px] text-white/85">
              <span className="grid size-7 place-items-center rounded-full bg-white/10 ring-1 ring-white/15">
                <CheckIcon />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <p className="relative z-10 text-sm text-white/45">
        Acesso exclusivo para colaboradores autorizados.
      </p>
    </aside>
  )
}

function LogoMark() {
  return (
    <div className="relative">
      <span className="text-[34px] leading-none font-semibold tracking-[-1.4px]">kaptu</span>
      <span
        className="absolute -top-1 -right-4 size-3.5 rounded-full bg-accent shadow-[0_0_0_6px_#ffd42a24]"
        aria-hidden="true"
      />
    </div>
  )
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m5 12.5 4.5 4.5L19 7.5"
        stroke="#FFD42A"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Decor() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute -top-24 -left-20 size-80 rounded-full bg-[#8f79f5]/20 blur-3xl" />
      <div className="absolute top-1/3 -right-16 size-72 rounded-full bg-[#ffd42a]/10 blur-3xl" />
      <div className="absolute -bottom-20 left-1/4 size-72 rounded-full bg-[#6549b1]/30 blur-3xl" />
      <div className="absolute inset-y-0 right-0 w-px bg-white/10" />
      <GridPattern />
    </div>
  )
}

function GridPattern() {
  return (
    <svg className="absolute inset-0 h-full w-full opacity-[0.07]" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="login-grid" width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M 44 0 L 0 0 0 44" fill="none" stroke="white" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#login-grid)" />
    </svg>
  )
}

export function MobileBrandHeader() {
  return (
    <div className="bg-sidebar relative flex items-center gap-3 overflow-hidden px-6 py-6 text-white lg:hidden">
      <div aria-hidden="true" className="absolute -top-10 -right-10 size-40 rounded-full bg-[#8f79f5]/25 blur-2xl" />
      <div className="relative">
        <span className="text-[30px] leading-none font-semibold tracking-[-1.2px]">kaptu</span>
        <span className="absolute -top-1 -right-3.5 size-3 rounded-full bg-accent" aria-hidden="true" />
      </div>
      <div className="relative ml-2 border-l border-white/20 pl-3 text-[9px] leading-[12px] font-medium tracking-[0.72px] text-white/60">
        SISTEMA
        <br />
        INTEGRADO
      </div>
    </div>
  )
}

export function BrandPill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-primary-soft px-3 py-1 text-[11px] font-medium tracking-[0.4px] text-primary-text">
      {children}
    </span>
  )
}
