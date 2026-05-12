import type { TIntlMessages } from '../types';

/**
 * One dynamic import per locale — no static JSON in the main chunk; webpack emits
 * a separate async chunk per `import()`.
 */
const loaders = {
	ar: () => import('./ar.json'),
	da: () => import('./da.json'),
	de: () => import('./de.json'),
	en: () => import('./en.json'),
	es: () => import('./es.json'),
	fr: () => import('./fr.json'),
	id: () => import('./id.json'),
	it: () => import('./it.json'),
	ja: () => import('./ja.json'),
	ko: () => import('./ko.json'),
	nl: () => import('./nl.json'),
	no: () => import('./no.json'),
	pl: () => import('./pl.json'),
	pt: () => import('./pt.json'),
	ro: () => import('./ro.json'),
	ru: () => import('./ru.json'),
	sv: () => import('./sv.json'),
	tr: () => import('./tr.json'),
	'zh-hans': () => import('./zh-hans.json'),
	'zh-hant': () => import('./zh-hant.json'),
};

export const localeMessageLoaders = loaders as unknown as Record<
	keyof typeof loaders,
	() => Promise<{ default: TIntlMessages }>
>;
