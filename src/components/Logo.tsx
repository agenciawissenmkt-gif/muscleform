import logoPng from '../assets/brand/logo-completa.png';
import logoWebp from '../assets/brand/logo-completa.webp';
import nameLightPng from '../assets/brand/nome-claro.png';
import namePng from '../assets/brand/nome.png';
import markPng from '../assets/brand/simbolo.png';
import markWebp from '../assets/brand/simbolo.webp';

/**
 * Logo Mega Beauty.
 * - "lg": a logo completa (símbolo, nome e "o app para salão de beleza"), na tela de entrada.
 * - "sm" / "md": símbolo + nome, no topo das telas.
 * - "light": para fundo escuro. O azul da logo some no escuro, então o símbolo vai
 *   num selo claro e o nome fica branco e bege (o mesmo desenho das letras).
 * WebP é bem mais leve; o PNG fica para os aparelhos antigos que não abrem WebP.
 */
export default function Logo({ size = 'md', light = false }: { size?: 'sm' | 'md' | 'lg'; light?: boolean }) {
  if (size === 'lg' && !light) {
    return (
      <picture className="block">
        <source srcSet={logoWebp} type="image/webp" />
        <img
          src={logoPng}
          alt="Mega Beauty — o app para salão de beleza"
          width={840}
          height={485}
          fetchPriority="high"
          draggable={false}
          className="h-auto w-[min(70vw,280px)] select-none"
        />
      </picture>
    );
  }
  const big = size !== 'sm';
  const mark = (
    <picture className="block shrink-0">
      <source srcSet={markWebp} type="image/webp" />
      <img src={markPng} alt="" width={183} height={150} draggable={false} className={`${big ? 'h-10' : 'h-8'} w-auto`} />
    </picture>
  );
  return (
    <div role="img" aria-label="Mega Beauty" className="flex select-none items-center gap-2.5">
      {light ? <span className="rounded-xl bg-white p-1 shadow-soft">{mark}</span> : mark}
      <img
        src={light ? nameLightPng : namePng}
        alt=""
        width={480}
        height={56}
        draggable={false}
        className={`${big ? 'h-[1.15rem]' : 'h-4'} w-auto`}
      />
    </div>
  );
}
