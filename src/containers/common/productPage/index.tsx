import { Component, type ComponentType, useMemo } from 'react';
import {
	getCitiesMap as getZCitiesMap,
	getCityByCode,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';

import type { SectionNavigatorItem } from 'Components/desktop/sectionNavigator/interface';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { sendVariableToDataLayer, trackEvent } from 'Utils/analytics';
import { getCategoriesAndSubCategoriesInfo } from 'Utils/categoryUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { getBaseSlugForProductPageSectionHeading } from 'Utils/gen';
import { isExternalWhitelabel } from 'Utils/hostUtils';
import {
	isHOHOItinerary as checkIfHOHOItinerary,
	isItineraryValid,
} from 'Utils/itineraryUtils';
import { getPrimaryCategoryId, getProductPageTitle } from 'Utils/productUtils';
import { getPinnedReviewsConfig, getReviewsFromStore } from 'Utils/reviewUtils';
import {
	getBooking,
	getCalendarInventories,
	getCollectionCardIdsByCityCode,
	getCurrentLanguageCode,
	getCurrentPage,
	getHost,
	getItineraries,
	getLanguages,
	getLocalizedContentLanguageCode,
	getPoiInfo,
	getPricing,
	getProduct,
	getSandboxID,
	getSelectedVariantId,
	getUser,
	isBot as checkIfBot,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	fetchCalendarInventories,
	fetchLinkedCalendarInventories,
} from 'Thunks/calendar';
import { fetchProduct } from 'Thunks/product';
import {
	resetBookingStore,
	setBookingStage,
	setBookingVariantId,
} from 'Actions/booking';
import { changeLocalizedContentLanguage } from 'Actions/language';
import { changePage } from 'Actions/page';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';
import { getLinkedTgidConfig } from 'Constants/linkedTgids';

import type {
	TProductPageCityStateArgs,
	TProductPageElementsProps,
} from './types';

/** Injects `intl` for itinerary section headings; use with `connectProductPage`. */
export function wrapProductPageWithIntl(
	// eslint-disable-next-line @typescript-eslint/no-explicit-any -- concrete product page classes use propTypes that do not match `ProductPageElementsProps` exactly
	Inner: ComponentType<any>,
): ComponentType<any> {
	const Wrapped = (props: Omit<TProductPageElementsProps, 'intl'>) => {
		const intl = useIntlAdapter();
		return <Inner {...(props as TProductPageElementsProps)} intl={intl} />;
	};
	Wrapped.displayName = `WithProductPageIntl(${
		Inner.displayName || (Inner as { name?: string }).name || 'ProductPage'
	})`;
	return Wrapped;
}

const getProductPageCityState = ({
	zState,
	product,
	routeCityCode,
}: TProductPageCityStateArgs) => {
	const productCityCode = product?.city?.code ?? null;
	const zustandCurrentCityCode = getZCurrentCityCode(zState);
	const currentCityCode =
		routeCityCode ?? zustandCurrentCityCode ?? productCityCode;
	const currentCity = currentCityCode
		? getCityByCode(zState, currentCityCode) ?? null
		: null;

	return {
		currentCityCode,
		currentCity,
		cities: getZCitiesMap(zState),
	};
};

class ProductPageElements extends Component<TProductPageElementsProps> {
	onComponentMount = () => {
		const {
			id,
			lang,
			changePage,
			fetchCalendarInventories,
			fetchLinkedCalendarInventories,
			resetBookingStore,
		} = this.props;
		changePage(PAGE_TYPE.EXPERIENCE);
		if (!id) return;
		// Use linked calendar fetch for linked TGIDs
		const linkedConfig = getLinkedTgidConfig(id);
		if (linkedConfig) {
			fetchLinkedCalendarInventories({ id, shouldFetchLivePrice: true });
		} else {
			fetchCalendarInventories({ id, shouldFetchLivePrice: true });
		}
		resetBookingStore({ id, lang });
	};

	componentDidMount() {
		const { product } = this.props;

		const { currency, listingPrice } = product || {};
		if (listingPrice) {
			const { finalPrice } = listingPrice;
			const experiencePrice = formatPrice(finalPrice, currency);
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.EXPERIENCE_PRICE,
				value: experiencePrice,
			});
		}

		this.onComponentMount();
		this.updateDocumentTitle();
	}

	componentDidUpdate(prevProps: TProductPageElementsProps) {
		const { id, lang } = this.props;
		// A language switch is a same-route GSSP navigation: `id` is unchanged
		// but the HYDRATE it triggers wipes client-only slices like the calendar
		// inventory (never populated by GSSP, not preserved across HYDRATE).
		// Without refetching, the BookButtonCard CTA waits forever on inventory
		// that never arrives. Re-initialise client data whenever id OR lang
		// changes so the inventory (and booking store) are repopulated.
		if (id !== prevProps.id || lang !== prevProps.lang) {
			this.onComponentMount();
		}

		this.updateDocumentTitle();
	}

	shouldDisableTranslate = () => {
		const { language } = this.props.product;
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		return language === this.props.lang.toUpperCase();
	};

	updateDocumentTitle = () => {
		const { product, intl } = this.props;
		document.title = getProductPageTitle(product, intl) || document.title;
	};

	setMachineTranslateCalloutBannerVisibility = () => {
		const { product } = this.props;
		this.setState((prevState: any) => ({
			...prevState,
			showMachineTranslatedCalloutBanner:
				product.contentMachineTranslated,
		}));
	};

	handleMachineTranslatedCalloutPrimaryCTAClick = async () => {
		const {
			fetchProduct,
			id,
			lang: selectedLang,
			product,
			currentCityCode,
			changeLocalizedContentLanguage,
		} = this.props;
		const productPrimaryCityCode = product.city.code;

		const secondaryCity =
			currentCityCode !== productPrimaryCityCode ? currentCityCode : '';
		const lang = (this.state as any).isSwitchedToOriginalLang
			? selectedLang!
			: 'en';
		this.setState((prevState: any) => ({
			...prevState,
			isContentTranslating: true,
		}));
		await fetchProduct({
			id,
			lang,
			secondaryCity,
			isTranslationRequest: lang === 'en',
			message: `product page - machine translation - client - ${window?.location?.href}`,
		});
		changeLocalizedContentLanguage({ lang });
		this.trackContentTranslationToggle(
			!(this.state as any).isSwitchedToOriginalLang,
		);
		this.setState((prevState: any) => ({
			...prevState,
			isSwitchedToOriginalLang: !prevState.isSwitchedToOriginalLang,
			isContentTranslating: false,
		}));
	};

	getAccordionHeading(element: Element): string | undefined {
		const target: HTMLButtonElement | null =
			element.querySelector('button');

		return target?.innerText;
	}

	generateNavigationSections(): SectionNavigatorItem[] {
		const nodes = document.querySelectorAll('.accordion-content');
		const slugCounts = new Map<string, number>();
		const sectionNodes = Array.from(nodes).flatMap((elem, index) => {
			const heading = this.getAccordionHeading(elem)?.trim();
			if (!heading) {
				elem.removeAttribute('id');
				return [];
			}
			const baseSlug = getBaseSlugForProductPageSectionHeading(
				heading,
				index,
			);
			const count = slugCounts.get(baseSlug) ?? 0;
			slugCounts.set(baseSlug, count + 1);
			const slug = count === 0 ? baseSlug : `${baseSlug}-${count}`;
			elem.id = slug;
			return [{ elem, heading }];
		});

		return sectionNodes.map(({ elem, heading }) => ({
			sectionId: elem.id,
			label: heading,
		}));
	}

	getItinerarySectionHeading() {
		const { itineraryData } = this.props;
		const showItinerary = this.shouldShowItinerarySection();
		const isHOHOItinerary = showItinerary
			? checkIfHOHOItinerary(itineraryData?.[0]!)
			: false;

		if (isHOHOItinerary) {
			return this.props.intl.t('HOHO.ROUTES_SCHEDULES');
		}
		return this.props.intl.t('ITINERARY.TAB');
	}

	shouldShowItinerarySection() {
		const { itineraryData } = this.props;
		const isPreviewMode = this.isItineraryInPreviewMode();
		return (
			itineraryData?.length &&
			itineraryData.every(itinerary =>
				isItineraryValid(itinerary, isPreviewMode),
			)
		);
	}

	shouldShowSummarySection(summaryData: any) {
		const { itineraryData } = this.props;
		const showItinerary = this.shouldShowItinerarySection();
		const isHOHOItinerary = showItinerary
			? checkIfHOHOItinerary(itineraryData?.[0]!)
			: false;

		if (isHOHOItinerary) {
			return false;
		} else {
			return summaryData;
		}
	}

	isItineraryInPreviewMode() {
		const { query } = this.props.router;
		const { bypassCache, itineraryPreviewId } = query;
		return !!(bypassCache && itineraryPreviewId);
	}

	getItineraryPreviewId() {
		const { query } = this.props.router;
		const { itineraryPreviewId } = query;
		return Number(itineraryPreviewId);
	}

	trackContentTranslationToggle = (isSwitchedToOriginalLang: boolean) => {
		const { product, lang } = this.props;
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.EXPERIENCE_PAGE.TRANSLATE_CONTENT_LINK_CLICKED,
			Action: isSwitchedToOriginalLang
				? 'View Original'
				: 'Translate Content',
			[ANALYTICS_PROPERTIES.EXPERIENCE_ID]: product.id,
			[ANALYTICS_PROPERTIES.LANGUAGE]: lang,
			[ANALYTICS_PROPERTIES.ENTITY_ID]: product.id,
			[ANALYTICS_PROPERTIES.CONTENT_TYPE]: 'Experience',
		});
	};
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { id, lang, query, cityCode } = ownProps;
	const product = getProduct(state, id);
	const cityState = getProductPageCityState({
		zState: ownProps.zState,
		product,
		routeCityCode: cityCode,
	});
	const { currentCityCode, currentCity, cities } = cityState;
	const effectiveCurrentCityCode = currentCityCode ?? undefined;
	const currentPage = getCurrentPage(state);
	const collectionIds = getCollectionCardIdsByCityCode(
		state,
		effectiveCurrentCityCode,
	);
	const nearByCityCodes =
		ownProps.zState?.nearByCities?.[effectiveCurrentCityCode || ''] || [];
	const primaryCategory = getPrimaryCategoryId(product);
	const categoriesAndSubCategoriesInfo = getCategoriesAndSubCategoriesInfo(
		state,
		{
			cityCode: effectiveCurrentCityCode,
			isExperiencePage: true,
			lang,
			primaryCategory,
			messages: ownProps.messages,
		},
	);
	const languages = getLanguages(state);
	const langDisplayName = languages?.find(
		(language: any) => language.code === lang,
	)?.name;
	const isBot = checkIfBot(state);
	const localizedContentLanguageCode = getLocalizedContentLanguageCode(state);
	const productStoreKey =
		lang === localizedContentLanguageCode ? 'byId' : 'byIdInEnglish';

	/*
	 * Doing this because while switching there is a intermediate stage, where the lang remains
	 * the same as before causing the productKey to be byIdInEnglish. For eg: it -> en.
	 * It stays on it in the intermediate stage before updating to en.
	 */
	const productData =
		state?.productStore?.[productStoreKey]?.[String(id)] || product;

	const poiInfo = getPoiInfo(state, { tgid: id });
	const host = getHost(state);
	return {
		id,
		query,
		lang,
		langDisplayName,
		booking: getBooking(state, String(id)),
		currentCity,
		currentCityCode,
		cities,
		product: productData,
		inventoryData: getCalendarInventories(state, id),
		reviews: getReviewsFromStore(state?.reviewStore, id),
		user: getUser(state),
		host: getHost(state),
		hideHeadoutCarousel: isExternalWhitelabel({ host }),
		hideDownloadSection: isExternalWhitelabel({ host }),
		hsid: getSandboxID(state),
		cookies: ownProps.cookies,
		variantId: getSelectedVariantId(state, String(id)),
		currentPage,
		collectionIds,
		nearByCityCodes,
		categoriesAndSubCategoriesInfo,
		isBot,
		poiInfo,
		itineraryData: getItineraries(state, id)?.itineraries,
		languageCode: getCurrentLanguageCode(state),
		pricing: getPricing(state, id),
		pinnedReviews: getReviewsFromStore(
			state?.reviewStore,
			id,
			'pinned',
			lang,
		),
		pinnedReviewsConfig: getPinnedReviewsConfig(state, id, lang),
	};
};

const mapDispatchToProps = {
	resetBookingStore,
	changePage: changePage,
	fetchProduct: fetchProduct,
	fetchCalendarInventories: fetchCalendarInventories,
	fetchLinkedCalendarInventories: fetchLinkedCalendarInventories,
	setBookingStage: setBookingStage,
	setBookingVariantId: setBookingVariantId,
	changeLocalizedContentLanguage: changeLocalizedContentLanguage,
};

const connectProductPage = (Inner: any) => {
	const ConnectedProductPage = (ownProps: any) => {
		const stateProps = useAppSelector((state: any) =>
			mapStateToProps(state, ownProps),
		);
		const dispatch = useAppDispatch();
		const dispatchProps = useMemo(() => {
			const b: any = {};
			for (const k of Object.keys(mapDispatchToProps))
				b[k] = (...a: any[]) =>
					dispatch((mapDispatchToProps as any)[k](...a));
			return b;
			// eslint-disable-next-line react-hooks/exhaustive-deps
		}, [dispatch]);
		return <Inner {...ownProps} {...stateProps} {...dispatchProps} />;
	};
	ConnectedProductPage.displayName = `ConnectProductPage(${
		Inner.displayName || (Inner as { name?: string }).name || 'ProductPage'
	})`;
	return ConnectedProductPage;
};

export default ProductPageElements;

export { connectProductPage };
