import Link from "next/link";
import { BloodSpatter, BulletHole, Rifle } from "@/components/arms";
import { Contours } from "@/components/contours";
import { buttonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-surface px-5">
      <Contours seed={11} hills={[[700, 310, 12]]} className="absolute inset-0 h-full w-full" />
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <BloodSpatter seed={404} className="blood absolute left-[8%] top-[14%] w-72 -rotate-12 opacity-75" />
        <BulletHole seed={4} className="absolute right-[16%] top-[22%] w-14 rotate-12" />
        <BulletHole seed={9} className="absolute right-[12%] top-[30%] w-10 -rotate-45" />
        <BulletHole seed={23} className="absolute bottom-[18%] left-[20%] w-12" />
        <Rifle className="absolute bottom-[10%] right-[-4rem] w-[min(40rem,80vw)] -rotate-[4deg] opacity-90 drop-shadow-[0_14px_10px_rgb(18_32_43/0.3)]" />
      </div>
      <div className="relative max-w-md text-center">
        <p className="font-record text-sm text-muted">Error 404</p>
        <h1 className="mt-2 text-6xl">Missing in action</h1>
        <p className="mt-3 text-lg text-muted">
          Nothing is charted at this address. It may have moved, or you may not have clearance to see it.
        </p>
        <Link href="/" className={`${buttonClass("signal", "lg")} mt-8`}>
          Return to base
        </Link>
      </div>
    </main>
  );
}
