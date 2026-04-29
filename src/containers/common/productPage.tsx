import { Component } from 'react';
import { connect } from 'react-redux';
import type { NextRouter } from 'next/router';
import type { TProductMeetingPointDetailsSliceState } from 'Zustand/slices/productMeetingPointDetails/type';

import type { TPinnedReviewsConfig, TReview } from '@headout/espeon/types';

import type { Itinerary } from 'Containers/common/Itinerary/interface';

import type { SectionNavigatorItem } from 'Components/desktop/sectionNavigator/interface';

import { sendVariableToDataLayer, trackEvent } from 'Utils/analytics';
import { getCategoriesAndSubCategoriesInfo } from 'Utils/categoryUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { isExternalWhitelabel } from 'Utils/hostUtils';
import {
	isHOHOItinerary as checkIfHOHOItinerary,
	isItineraryValid,
} from 'Utils/itineraryUtils';
import { getLocalizationLabels } from 'Utils/localizationUtils';
import { getPrimaryCategoryId, getProductPageTitle } from 'Utils/productUtils';
import { getPinnedReviewsConfig, getReviewsFromStore } from 'Utils/reviewUtils';
import {
	getBooking,
	getCalendarInventories,
	getCitiesMap,
	getCollectionCardIdsByCityCode,
	getCurrentLanguageCode,
	getCurrentPage,
	getHost,
	getItineraries,
	getLanguages,
	getLocalizedContentLanguageCode,
	getNearByCityCodes,
	getPoiInfo,
	getPricing,
	getProduct,
	getSandboxID,
	getSelectedVariantId,
	getUser,
	isBot as checkIfBot,
} from 'Utils/stateUtils';

import {
	fetchCalendarInventories,
	fetchLinkedCalendarInventories,
} from 'Thunks/calendar';
import { fetchProduct } from 'Thunks/product';
import { fetchSimilarProducts } from 'Thunks/similarProducts';
import { fetchTravelerMediaByTgid } from 'Thunks/travelerMedia';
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
import { strings } from 'Constants/strings';

type ProductPageElementsProps = {
	citiesMap?: any;
	currentCity?: any;
	currentCityCode?: string;
	product?: any;
	reviews?: any;
	topReviews?: any;
	id?: string;
	lang?: string;
	langDisplayName?: string;
	params?: any;
	location?: any;
	user?: any;
	query?: any;
	similarProductIds?: any;
	resetBookingStore: (...args: any[]) => any;
	changePage: (...args: any[]) => any;
	fetchProduct: (...args: any[]) => any;
	fetchTravelerMediaByTgid: (...args: any[]) => any;
	fetchCalendarInventories: (...args: any[]) => any;
	fetchLinkedCalendarInventories: (...args: any[]) => any;
	fetchSimilarProducts: (...args: any[]) => any;
	setBookingStage: (...args: any[]) => any;
	changeCity: (...args: any[]) => any;
	setBookingVariantId: (...args: any[]) => any;
	changeLocalizedContentLanguage: (payload: { lang: string }) => void;
	host: string;
	variantId?: number;
	countryCode?: string;
	inventoryData?: any;
	hsid?: string;
	isSeatmap?: boolean;
	isBot?: boolean;
	poiInfo?: any;
	itineraryData?: Itinerary[];
	languageCode: string;
	router: NextRouter;
	booking?: any;
	pinnedReviews?: TReview[];
	pinnedReviewsConfig?: TPinnedReviewsConfig;
	hideHeadoutCarousel?: boolean;
	hideDownloadSection?: boolean;
	zState: {
		productMeetingPointDetails: TProductMeetingPointDetailsSliceState['productMeetingPointDetails'];
	};
};

class ProductPageElements extends Component<ProductPageElementsProps> {
	onComponentMount = () => {
		const {
			id,
			lang,
			changePage,
			fetchTravelerMediaByTgid,
			fetchCalendarInventories,
			fetchLinkedCalendarInventories,
			fetchSimilarProducts,
			resetBookingStore,
		} = this.props;
		changePage(PAGE_TYPE.EXPERIENCE);
		// Use linked calendar fetch for linked TGIDs
		const linkedConfig = id ? getLinkedTgidConfig(id) : null;
		if (linkedConfig) {
			fetchLinkedCalendarInventories({ id, shouldFetchLivePrice: true });
		} else {
			fetchCalendarInventories({ id, shouldFetchLivePrice: true });
		}
		fetchSimilarProducts({ id, lang });
		resetBookingStore({ id });
	};

	componentDidMount() {
		const { id, lang, product, resetBookingStore } = this.props;

		const { currency, listingPrice } = product || {};
		if (listingPrice) {
			const { finalPrice } = listingPrice;
			const experiencePrice = formatPrice(finalPrice, currency);
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.EXPERIENCE_PRICE,
				value: experiencePrice,
			});
		}

		resetBookingStore({ id, lang });
		this.onComponentMount();
		this.updateDocumentTitle();
	}

	componentDidUpdate(prevProps: ProductPageElementsProps) {
		const { id } = this.props;
		if (id !== prevProps.id) {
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
		const { product } = this.props;
		document.title = getProductPageTitle(product) || document.title;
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
		const [localizedStrings] = await Promise.all([
			getLocalizationLabels({
				lang,
			}),
			fetchProduct({
				id,
				lang,
				secondaryCity,
				isTranslationRequest: lang === 'en',
				message: `product page - machine translation - client - ${window?.location?.href}`,
			}),
		]);
		if (localizedStrings) {
			strings.setContent({ default: localizedStrings });
			changeLocalizedContentLanguage({ lang });
			this.trackContentTranslationToggle(
				!(this.state as any).isSwitchedToOriginalLang,
			);
			this.setState((prevState: any) => ({
				...prevState,
				isSwitchedToOriginalLang: !prevState.isSwitchedToOriginalLang,
				isContentTranslating: false,
			}));
		}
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
			const baseSlug =
				heading
					.toLowerCase()
					.replace(/[^a-z0-9]+/g, '-')
					.replace(/^-|-$/g, '') || `section-${index}`;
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
			return strings.HOHO.ROUTES_SCHEDULES;
		} else {
			return strings.ITINERARY.TAB;
		}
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

	sectionExpandMap: Record<string, () => void> = {};

	handleRegisterSectionExpand = (heading: string, expandFn: () => void) => {
		this.sectionExpandMap[heading] = expandFn;
	};

	handleDeregisterSectionExpand = (heading: string) => {
		delete this.sectionExpandMap[heading];
	};

	handleExpandSection = (sectionId: string) => {
		const { navigatorSections } = this.state as {
			navigatorSections: SectionNavigatorItem[];
		};
		const heading = navigatorSections?.find(
			s => s.sectionId === sectionId,
		)?.label;
		if (heading) {
			this.sectionExpandMap[heading]?.();
		}
	};
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { id, lang, query } = ownProps;
	const product = getProduct(state, id);
	const currentCityCode = state?.city?.currentCityCode;
	const similarProductIds =
		state?.similarProductStore?.[String(id)]?.productIdList || [];
	const currentPage = getCurrentPage(state);
	const collectionIds = getCollectionCardIdsByCityCode(
		state,
		currentCityCode,
	);
	const nearByCityCodes = getNearByCityCodes(state);
	const primaryCategory = getPrimaryCategoryId(product);
	const categoriesAndSubCategoriesInfo = getCategoriesAndSubCategoriesInfo(
		state,
		{
			cityCode: currentCityCode,
			isExperiencePage: true,
			lang,
			primaryCategory,
		},
	);
	const languages = getLanguages(state);
	const langDisplayName = languages.find(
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
		currentCity: state?.city?.citiesMap?.[currentCityCode],
		currentCityCode,
		citiesMap: getCitiesMap(state),
		product: productData,
		inventoryData: getCalendarInventories(state, id),
		reviews: getReviewsFromStore(state?.reviewStore, id),
		user: getUser(state),
		host: getHost(state),
		hideHeadoutCarousel: isExternalWhitelabel({ host }),
		hideDownloadSection: isExternalWhitelabel({ host }),
		hsid: getSandboxID(state),
		similarProductIds,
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
		pinnedReviews: getReviewsFromStore(state?.reviewStore, id, 'pinned'),
		pinnedReviewsConfig: getPinnedReviewsConfig(state, id),
	};
};

const mapDispatchToProps = {
	resetBookingStore,
	changePage: changePage,
	fetchProduct: fetchProduct,
	fetchTravelerMediaByTgid: fetchTravelerMediaByTgid,
	fetchSimilarProducts: fetchSimilarProducts,
	fetchCalendarInventories: fetchCalendarInventories,
	fetchLinkedCalendarInventories: fetchLinkedCalendarInventories,
	setBookingStage: setBookingStage,
	setBookingVariantId: setBookingVariantId,
	changeLocalizedContentLanguage: changeLocalizedContentLanguage,
};

const connectProductPage = connect(mapStateToProps, mapDispatchToProps);

const serverFunctions = {};

export default ProductPageElements;

export { connectProductPage };
