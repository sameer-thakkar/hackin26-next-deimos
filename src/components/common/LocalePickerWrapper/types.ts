import type {
	TActiveTab,
	TAnchorPosition,
	TPickerVariant,
} from '@headout/espeon/components/common/LanguageAndCurrencyPicker';

export type TLocalePickerWrapperProps = {
	/** Controls which variant of the component to render */
	variant: TPickerVariant;
	/** Whether the picker is open */
	isOpen: boolean;
	/** Callback fired to close the picker */
	onClose: () => void;
	/** Which tab should be active by default when opened */
	defaultActiveTab?: TActiveTab;
	/** Anchor position for desktop popup (top/left pixel values) */
	anchorPosition?: TAnchorPosition;
	/** Location object from router (pathname, query, asPath, href). Falls back to current Next.js router if omitted. */
	location?: {
		pathname?: string;
		query?: Record<string, string | string[] | undefined>;
		asPath?: string;
		href?: string;
	};
	/** Active language code from URL query param */
	paramLang?: string;
	/** Current page type (used for student discount / sitemap page checks) */
	currentPage?: string;
};

export type TBuildCurrencyListsParams = {
	rawCurrenciesMap: Record<string, any> | undefined;
	locationCurrency: string | undefined;
	currentCurrencyCode: string;
	destinationCurrency: string | undefined;
};
