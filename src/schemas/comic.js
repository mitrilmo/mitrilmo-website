// Comic mit Mo. Dateiname = Slug, der Fließtext ist der Inhalt der vier Bilder als Text (Screenreader, „Text zum Comic“).
// date ist der Tag, ab dem der Comic auf der Website zu sehen ist (nach dem Datum des Besuchers, src/lib/comics.js).
import { z } from 'astro/zod';
import { date } from './common.js';

export const comicSchema = ({ image }) =>
  z.object({
    title: z.string().min(3),
    date,
    image: image(),
  });
