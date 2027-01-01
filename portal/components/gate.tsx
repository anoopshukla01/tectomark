import Image from 'next/image';
import type { ReactNode } from 'react';
import { Word } from './word';
import { Sticker } from './sticker';

/** The signed-out screens: the site's hero, with a form where the sentence would be. */
export function Gate({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="relative mx-auto min-h-svh max-w-[1560px] overflow-clip px-(--g) pb-12">
      <div className="flex h-(--h) items-center"><a href="https://tectomark.online" className="logo" aria-label="Tecto Mark website" /></div>
      <p className="pt-1 pb-4 text-[clamp(24px,2.7vw,42px)] leading-tight font-medium">See your project&apos;s</p>
      <Word text="PROGRESS" className="w-full" max={270} label="progress" />
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-[66%] hidden w-[min(62svh,620px)] -translate-x-1/2 md:block">
        <Image src="/calm-base.webp" width={1275} height={1275} alt="" loading="lazy" unoptimized className="grain" />
        <span className="absolute top-[19%] left-[4%]"><Sticker name="calendar" size={74} tilt={-7} /></span>
        <span className="absolute top-[7%] left-[27%]"><Sticker name="ticks" size={66} tilt={5} /></span>
        <span className="absolute top-[5%] left-[56%]"><Sticker name="browser" size={70} tilt={-4} /></span>
        <span className="absolute top-[18%] left-[82%]"><Sticker name="bell" size={72} tilt={8} /></span>
      </div>
      <section className="relative mt-8 w-full max-w-[400px] bg-bg md:-mt-[7vw] md:pt-6 md:pr-6 lg:mt-4 lg:bg-transparent lg:p-0">
        <h1 className="!text-[30px]">{title}</h1>
        <div className="mt-5">{children}</div>
      </section>
    </main>
  );
}
