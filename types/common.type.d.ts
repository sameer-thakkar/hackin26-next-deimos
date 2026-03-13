import type { LocalizedStringsMethods } from 'react-localization';
import type { NextPageContext } from 'next';
import type { Store } from 'redux';
import type { TZustandStore } from 'Zustand/type';

import type { EN } from 'Static/labels/english';

type TStaticStringLabels = typeof EN & LocalizedStringsMethods;

// Context object passed to page getInitialProps across the app
// Includes only fields we actually use in pages and utils
type TNextCookiesContext = Pick<NextPageContext, 'req' | 'res'>;

type TPageCtx = TNextCookiesContext & {
	store: Store;
	query: Record<string, any>;
	pathname: string;
	asPath: string;
	localizedStrings?: TStaticStringLabels | null;
	isBot?: boolean;
	zStore: TZustandStore;
};

declare global {
	/**
	 * Experimentation/A/B testing information from Algolia search.
	 * Contains details about which variant (control/treatment) this result belongs to.
	 */
	interface IExperimentationInfo {
		abTestId?: number;
		abTestVariantId?: number;
		variantDescription?: string;
	}
}
