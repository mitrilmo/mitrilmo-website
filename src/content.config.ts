import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { tourSchema } from './schemas/tour.js';
import { videoSchema } from './schemas/video.js';
import { storySchema } from './schemas/story.js';
import { eventSchema } from './schemas/event.js';
import { projectSchema } from './schemas/project.js';
import { newsSchema } from './schemas/news.js';
import { comicSchema } from './schemas/comic.js';
import { pageSchema } from './schemas/page.js';
import { wissenSchema } from './schemas/wissen.js';

// Eine Datei pro Inhalt, Dateiname = ID (Slug bzw. YouTube-ID). Fehlerhafte Einträge brechen den Build.
// Bilder liegen als Originale unter src/assets/images/ und werden von Astro beim Bauen verkleinert (image()).
const tours = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tours' }),
  schema: ({ image }) => tourSchema({ reference, image }),
});
const videos = defineCollection({
  // ID = Dateiname mit Groß-/Kleinschreibung der YouTube-ID (der Standard würde sie klein schreiben und reference() fände sie nicht)
  loader: glob({ pattern: '**/*.md', base: './src/content/videos', generateId: ({ entry }) => entry.replace(/.md$/, '') }),
  schema: ({ image }) => videoSchema({ image }),
});
const stories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/stories' }),
  schema: ({ image }) => storySchema({ reference, image }),
});
const events = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
  schema: eventSchema,
});
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: projectSchema,
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: ({ image }) => newsSchema({ reference, image }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: pageSchema,
});

// Wissensbereich: ein Thema pro YAML-Datei (Module, Lektionen, Quiz), Dateiname = Adresse der Seite /wissen/<name>.html
const wissen = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/wissen' }),
  schema: wissenSchema,
});

// Comics mit Mo, Seite /comics.html und Block auf der Startseite
const comics = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/comics' }),
  schema: ({ image }) => comicSchema({ image }),
});

export const collections = { comics, tours, videos, stories, events, projects, news, pages, wissen };
