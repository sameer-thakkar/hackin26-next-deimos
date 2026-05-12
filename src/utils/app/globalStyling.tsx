import type { ComponentType, ReactNode } from 'react';
import dynamic from 'next/dynamic';

import { LANGUAGE_MAP } from '@headout/espeon/constants/localisation';

const ArabicGlobalStyle = dynamic(() =>
	import(
		/* webpackChunkName: 'ArabicGlobalStyle' */ 'Static/globalStyles/arabic'
	).then(module => module.ArabicGlobalStyle),
);

const LANGUAGE_GLOBAL_STYLES: Partial<Record<string, ComponentType>> = {
	[LANGUAGE_MAP.ar.code]: ArabicGlobalStyle,
};

export function getLanguageBasedGlobalStyling(lang: string): ReactNode {
	const GlobalStyle = LANGUAGE_GLOBAL_STYLES[lang];

	return GlobalStyle ? <GlobalStyle /> : null;
}
