import { type StaticImageData } from "next/image";

import zach01 from "~/assets/photos/zach-cooke/01.jpg";
import zach02 from "~/assets/photos/zach-cooke/02.jpg";
import zach03 from "~/assets/photos/zach-cooke/03.jpg";
import zach04 from "~/assets/photos/zach-cooke/04.jpg";

import nico01 from "~/assets/photos/nico-daniels/01.jpg";
import nico02 from "~/assets/photos/nico-daniels/02.jpg";
import nico03 from "~/assets/photos/nico-daniels/03.jpg";
import nico04 from "~/assets/photos/nico-daniels/04.jpg";
import nico05 from "~/assets/photos/nico-daniels/05.jpg";
import nico06 from "~/assets/photos/nico-daniels/06.jpg";
import nico07 from "~/assets/photos/nico-daniels/07.jpg";
import nico08 from "~/assets/photos/nico-daniels/08.jpg";
import nico09 from "~/assets/photos/nico-daniels/09.jpg";

import kimani01 from "~/assets/photos/kimani-worghs/01.jpg";
import kimani02 from "~/assets/photos/kimani-worghs/02.jpg";
import kimani03 from "~/assets/photos/kimani-worghs/03.jpg";
import kimani04 from "~/assets/photos/kimani-worghs/04.jpg";
import kimani05 from "~/assets/photos/kimani-worghs/05.jpg";

import pixel01 from "~/assets/photos/pixelmouth/01.jpg";
import pixel02 from "~/assets/photos/pixelmouth/02.jpg";
import pixel03 from "~/assets/photos/pixelmouth/03.jpg";
import pixel04 from "~/assets/photos/pixelmouth/04.jpg";

/**
 * Photos are web-sized copies of the originals on S3, made by
 * `scripts/optimize-photos.sh`. Importing them (instead of using URLs) lets
 * Next.js know each photo's size up front and show a blurred preview while
 * the full image loads.
 */
export type Artist = {
  /** Used for the section id, so `/#nico-daniels` links straight to it. */
  slug: string;
  name: string;
  photos: StaticImageData[];
};

export const artists: Artist[] = [
  {
    slug: "zach-cooke",
    name: "Zach Cooke",
    photos: [zach01, zach02, zach03, zach04],
  },
  {
    slug: "nico-daniels",
    name: "Nico Daniels",
    photos: [
      nico01,
      nico02,
      nico03,
      nico04,
      nico05,
      nico06,
      nico07,
      nico08,
      nico09,
    ],
  },
  {
    slug: "kimani-worghs",
    name: "Kimani Worghs",
    photos: [kimani01, kimani02, kimani03, kimani04, kimani05],
  },
  {
    slug: "pixelmouth",
    name: "PixelMouth",
    photos: [pixel01, pixel02, pixel03, pixel04],
  },
];

export const getArtist = (slug: string): Artist => {
  const artist = artists.find((a) => a.slug === slug);
  if (!artist) throw new Error(`Unknown artist: ${slug}`);
  return artist;
};

/** Safe index into an artist's photos (the tsconfig flags unchecked access). */
export const photo = (slug: string, index: number): StaticImageData => {
  const image = getArtist(slug).photos[index];
  if (!image) throw new Error(`${slug} has no photo #${index}`);
  return image;
};
