import { atom } from 'jotai';

import { getDictionary } from '../../../app/src/utils/localization';

import { languageAtom } from './language';

export const dictionaryAtom = atom(async get => {
	const { code: lang } = get(languageAtom) ?? {};
	return await getDictionary({ lang: lang || 'en' });
});
