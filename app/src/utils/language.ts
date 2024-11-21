import type { TLanguage, TLanguages } from '../api/language';

export const getLanguageMapFromList = (
	languages: TLanguages,
): { [key: string]: TLanguage } =>
	languages.reduce((acc, language) => {
		acc[language.code] = language;
		return acc;
	}, {} as ReturnType<typeof getLanguageMapFromList>);

export const getLanguageUrl = ({
	currentLanguage,
	path,
	urlSlugsLanguageMap,
	queryString,
	newLanguageCode,
}: {
	currentLanguage: string;
	path: string;
	urlSlugsLanguageMap: { [key: string]: string } | null;
	queryString: string;
	newLanguageCode: string;
}) => {
	const pathHasEnglishLangToken = path.indexOf('/en/') > -1;

	if (urlSlugsLanguageMap) {
		return (
			urlSlugsLanguageMap?.[newLanguageCode.toUpperCase()] + queryString
		);
	}

	if (
		currentLanguage === 'en' &&
		newLanguageCode !== 'en' &&
		!pathHasEnglishLangToken
	) {
		return `/${newLanguageCode}${path}?${queryString}`;
	}

	return `${path}?${queryString}`.replace(
		`/${currentLanguage}/`,
		`/${newLanguageCode}/`,
	);
};
