import { type NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { ArrowLeftIcon } from "@heroicons/react/20/solid";

import MagazineBook from "~/components/magazine-book";

const Book: NextPage = () => {
  return (
    <>
      <Head>
        <title>The Book · PARSONS MAGAZINE</title>
        <meta
          name="description"
          content="Flip through Parsons Magazine: photography by Zach Cooke, Nico Daniels, Kimani Worghs and PixelMouth."
        />
      </Head>

      <div className="app-height flex flex-col overflow-hidden bg-black text-white">
        <header className="flex shrink-0 items-center justify-between px-4 py-4 sm:px-8 sm:py-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded text-sm font-semibold text-white/70 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ArrowLeftIcon className="h-4 w-4" aria-hidden />
            Magazine
          </Link>
          <span className="text-sm font-bold sm:text-base">
            PARSONS MAGAZINE
          </span>
        </header>

        <main className="flex min-h-0 flex-1 flex-col items-center justify-center px-4 pb-6">
          <MagazineBook />
        </main>
      </div>
    </>
  );
};

export default Book;
