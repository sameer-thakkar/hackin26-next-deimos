/* Node Dependencies */
import React from 'react';
/* Components/Containers */
import PurchaseAndGiftCreditsDesktop from 'Containers/desktop/purchaseAndGiftCredits';
import PurchaseAndGiftCreditsMobile from 'Containers/mobile/purchaseAndGiftCredits';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getBaseUrl, getCurrentUrl } from 'Utils/urlUtils';
import { hasValidCurrencyCode } from 'Utils/bookingFlowUtils';
/* Actions/Thunks*/
import { fetchCreditsDiscountedSlabs } from 'Thunks/creditsDiscountedSlabs';
import { changeCurrency } from 'Actions/currency';
import { fetchCategoriesByIds } from 'Thunks/category';
import { categoryStore, subCategories } from 'Reducers/category';
import { creditsDiscountedSlabs } from 'Reducers/creditsDiscountedSlabs';
import { injectReducers, withReducers } from 'Store/injectReducers';
/* Constants */
import { BUY_CREDITS_CATEGORIES_IDS } from 'Constants/constants';
import { strings } from 'Constants/strings';

const PurchaseAndGiftCredits = props => {
	return PlatformUtils.isDesktop() ? (
		<PurchaseAndGiftCreditsDesktop {...props} />
	) : (
		<PurchaseAndGiftCreditsMobile {...props} />
	);
};

PurchaseAndGiftCredits.getInitialProps = async ({
	store,
	req,
	query,
	localizedStrings,
}) => {
	injectReducers(store, reducers);
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const { currency: currencyFromUrl, lang } = query;
	if (hasValidCurrencyCode(currencyFromUrl)) {
		await store.dispatch(changeCurrency({ currencyCode: currencyFromUrl }));
	}
	await store.dispatch(fetchCreditsDiscountedSlabs());
	await store.dispatch(
		fetchCategoriesByIds({ categoriesId: BUY_CREDITS_CATEGORIES_IDS }),
	);

	const getTitle = () =>
		'Give the Gift of Headout Experiences | Gift Cards | Available Online | Headout';
	const getMetaDescription = () =>
		"Buy an incredible gift of an experience for yourself or your loved ones with Headout credits. Move over flowers and gadgets, it's time for a gift that matters.";
	const getCanonicalUrl = () => `${getBaseUrl()}/buy-gift-credits`;
	const isNoIndex = () => false;

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	return {
		lang,
		helmetFunctions: {
			title: getTitle(),
			canonicalUrl: getCanonicalUrl(),
			metaDescription: getMetaDescription(),
			isNoIndex: isNoIndex(),
			currentUrl,
		},
		isAlternateUrl: true,
	};
};

const reducers = {
	categoryStore,
	subCategories,
	creditsDiscountedSlabs,
};

export default withReducers(PurchaseAndGiftCredits, reducers);
