import { CLINICA } from '../data/clinica';
import { BotanicalSprig } from './Header';

export function Footer() {
  return (
    <footer className="bg-[#f2ede4] px-5 py-10 sm:px-[5.6%]">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3 text-[#30504a]">
          <BotanicalSprig className="h-6 w-6 text-[#30504a]" />
          <div className="flex flex-col leading-none">
            <span className="font-editorial text-[20px] font-normal tracking-[-0.02em]">
              del carmen
            </span>
            <span className="mt-1 text-[8px] font-medium uppercase tracking-[0.2em] text-[#30504a]/70">
              Centro Veterinario
            </span>
          </div>
        </div>

        <p className="text-[12px] text-[#30504a]/75">
          Un lugar más sereno para quienes más querés · ©{' '}
          {new Date().getFullYear()} {CLINICA.nombre}
        </p>

        <div className="flex items-center gap-6 text-[12px] font-medium text-[#30504a]">
          <a
            href={CLINICA.telefonoHref}
            className="transition-colors hover:text-[#cf9c72]"
          >
            Tel. {CLINICA.telefonoDisplay}
          </a>
          <a
            href="#inicio"
            className="transition-colors hover:text-[#cf9c72]"
          >
            Volver arriba ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
