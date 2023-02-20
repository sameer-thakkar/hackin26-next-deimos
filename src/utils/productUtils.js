import groupBy from 'lodash.groupby';
import moment from 'moment';
import {
	DESCRIPTORS_RANKING_LOGIC,
	DIGITAL_EXPERIENCE_CITY_CODE,
	FLEXIBLE_START_TIME,
	getDescriptorsMap,
	MAX_DESCRIPTORS_DISPLAYED,
	PRODUCT_TAG_TYPE,
	PROFILE_TYPE,
	SEO_NON_INDEXABLE_LANGUAGE_CODES,
	SORT_ORDER,
	SORT_TYPE,
	SUFFIX_PRODUCT_NAME,
	TICKETS_CATEGORY,
	TOUR_TYPE,
	VALIDITY_TYPES,
	GP_MOTORS_TGIDS,
	WANDERFEST,
} from 'Constants/constants';
import { EN } from 'Static/labels/english';
import { formatPrice, getFirstOccurringDate } from './gen';
import {
	addDay,
	format,
	formatDurationToHoursMinutes,
	getCancellationDayAndTime,
	getCurrentDateInTimezone,
	getDurationInDays,
	getDurationInHours,
	getHumanReadableDateTime,
	getMomentLocaleAndHumanReadableDate,
	isDateValid,
	localDateToJsDate,
} from './dateUtils';
import { strings } from 'Constants/strings';
import {
	getFlexiTours,
	isComboVariant,
	isSeatmap,
	isTourGroupOpenDated,
} from './bookingFlowUtils';
import { getPriceProfile } from './bookingUtils';
import { getPaxPriceDetails, getPriceTag } from './pricingUtils';
import { getExtraChargesList } from './breakupUtils';
import {
	getApiString,
	getBaseUrl,
	getHostName,
	getSEOLanguageLabel,
	getWebPathString,
} from './urlUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import { getImgixImageUrlFixed, sanitiseURLProtocol } from 'Utils/imageUtils';
import { getTicketValidityByTourId } from 'Utils/checkoutMetadata';
import { getLocalizedPercentage } from 'Utils/localizationUtils';
import { getCityUrlAsPath, getGlobalPageUrlAsPath } from './cityUtils';
import { getAllAttractionsAsPath } from './collectionsUtils';

export const getCashbackAmount = product => {
	const { listingPrice } = product;
	if (!listingPrice) return null;
	const { cashbackValue, cashbackType } = listingPrice;
	if (cashbackValue && cashbackValue > 0) {
		if (cashbackType === 'ABSOLUTE') {
			const { currency } = product;
			const priceAsString = formatPrice(cashbackValue, currency);
			return `${priceAsString}`;
		} else if (cashbackType === 'PERCENTAGE') {
			return `${cashbackValue}%`;
		}
	}
	return null;
};

export const getAddressAsString = product => {
	if (!product) {
		return '';
	}
	const { startLocation } = product;
	const { addressLine1, addressLine2, cityName } = startLocation;
	const addressLines = [];
	if (isDigitalExperienceProduct(product)) return addressLine1;
	if (addressLine1) addressLines.push(addressLine1);
	if (addressLine2) addressLines.push(addressLine2);
	if (cityName) addressLines.push(cityName);

	return addressLines.join(', ');
};

export const getURLSlugForEntity = ({
	product,
	paramLang = 'en',
	relative = false,
}) => {
	if (!product) return null;
	const { supportedLanguages } = product;
	const apiLang = isProductSupportedInCurrentLanguage({
		paramLang: paramLang,
		supportedLanguages,
	})
		? getApiString(paramLang)
		: 'EN';
	const productUrl = product?.urlSlugs?.[apiLang];
	return `${relative ? '' : getBaseUrl()}${productUrl}`;
};

export const getAlternateURL = ({ product, paramLang, relative = false }) => {
	if (!product) return null;
	const productUrl = product?.url;
	const canonicalUrl = product?.canonicalUrl;
	const langPrefix =
		paramLang && paramLang.toUpperCase() !== 'EN'
			? `/${paramLang.toLowerCase()}`
			: '';
	return `${relative ? '' : getBaseUrl()}${langPrefix}${
		canonicalUrl || productUrl
	}`;
};

export const isNoIndex = ({
	product,
	paramLang = 'en',
	isCityDiscoverable,
}) => {
	if (!product) return false;
	if (!isCityDiscoverable) return true;
	const { noIndex, supportedLanguages } = product;
	if (!supportedLanguages?.includes(paramLang?.toUpperCase?.() || 'EN'))
		return true;
	if (noIndex === true) return true;
	return false;
};

export const isProductSupportedInCurrentLanguage = ({
	paramLang = 'en',
	supportedLanguages,
}) => {
	return !!supportedLanguages.includes(getApiString(paramLang));
};

export const isBroadwayProduct = productCard => {
	const { allTags } = productCard;
	return allTags.filter(x => x.includes('BROAD')).length > 0;
};

export const isSelfCreditProduct = tags => {
	if (!tags || Object.keys(tags).length === 0) return null;
	return (
		tags?.filter(x => x.includes(PRODUCT_TAG_TYPE.SELF_CREDIT)).length > 0
	);
};

export const isGiftCreditProduct = tags => {
	if (!tags || Object.keys(tags).length === 0) return null;
	return (
		tags?.filter(x => x.includes(PRODUCT_TAG_TYPE.GIFT_CREDIT)).length > 0
	);
};

export const isDiscountedFuturesProduct = tags => {
	if (!tags || Object.keys(tags).length === 0) return null;
	return (
		tags?.filter(x => x.includes(PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES))
			.length > 0
	);
};

export const getDiscountedFuturesExpiryDate = variants => {
	const expiryVariantTime = variants.map(variant => {
		let expiryTourTime = '';
		const futureTours = variant?.tours?.filter(tour =>
			tour?.tags?.includes(PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES),
		);
		if (futureTours?.length > 0) {
			const expiryTimeInfo = [];
			futureTours.forEach(tour => {
				expiryTimeInfo.push(tour?.discountedFutureExpiry);
			});
			expiryTourTime = getFirstOccurringDate(expiryTimeInfo);
		}
		return expiryTourTime;
	});
	return getFirstOccurringDate(expiryVariantTime) || '';
};

export const getTourRelatedExpiryDate = ({ product, booking }) => {
	if (product && booking) {
		const { discountedFuturesExpiryDate, tours } = product;
		const { selectedTourId } = booking;
		if (!selectedTourId) return discountedFuturesExpiryDate;
		return format(
			localDateToJsDate(
				tours.filter(
					tour => Number(tour?.id) === Number(selectedTourId),
				)?.[0]?.discountedFutureExpiry,
			),
			'mmmm d, yyyy',
		);
	}
	return '';
};

export const getProductCardClickUrl = ({
	productCard,
	paramLang = 'en',
	withBase = false,
}) => {
	const { tourGroupUrl } = productCard;
	const bookingPageUrl = tourGroupUrl.replace(/\/tour\//, '/book/');
	if (isOneTimeEvent(productCard)) {
		return bookingPageUrl;
	}
	const currentLang = paramLang ? paramLang.toUpperCase() : 'EN';
	const entitySlug = productCard?.urlSlugs?.[getApiString(currentLang)];

	return `${withBase ? getBaseUrl() : ''}${entitySlug}`;
};

export const getReviewsPageUrl = ({ product, paramLang, withBase = false }) => {
	if (!product) return null;
	const langPrefix = paramLang && paramLang !== 'en' ? `/${paramLang}` : '';
	return `${withBase ? getBaseUrl() : ''}${langPrefix}${product?.url.replace(
		/\/tour\//,
		'/reviews/',
	)}`;
};

export const getSiteMapMetaData = ({
	product,
	currentCity,
	lang = 'en',
	slots,
}) => {
	const {
		id: sku,
		name,
		imageUploads,
		listingPrice,
		reviewsDetails,
		topReviews,
		shortSummary,
	} = product;
	const imageUrls = [];
	for (const imgObject of imageUploads) {
		const imageUrl = imgObject?.url;
		imageUrls.push(
			sanitiseURLProtocol(imageUrl, 'auto=compress&w=768&h=480&fit=min'),
		);
	}
	let metaData = null;
	if (listingPrice) {
		metaData = {
			'@context': 'http://www.schema.org',
			'@type': 'Product',
			url: getURLSlugForEntity({ product, paramLang: lang }),
			brand: {
				'@type': 'Organization',
				name: 'Headout',
			},
			name,
			image: imageUrls[0],
			description: shortSummary,
			sku,
			productID: sku,
			offers: getOffersSchema({ product, lang }),
		};

		// Adding AggregateRating as a part of StructuredData
		if (reviewsDetails) {
			const { reviewsCount, averageRating, ratingsCount } =
				reviewsDetails;
			if (reviewsCount || averageRating || ratingsCount) {
				metaData.aggregateRating = {
					'@type': 'AggregateRating',
					bestRating: 5,
					worstRating: 1,
					...(averageRating && { ratingValue: averageRating }),
					...(ratingsCount && { ratingCount: ratingsCount }),
					...(reviewsCount && { reviewCount: reviewsCount }),
				};
			}
		}
		// Adding Reviews as a part of StructuredData
		if (topReviews) {
			metaData.review = getReviewsSchema({
				topReviews,
				name,
			});
		}
	}
	const { linkUrls, linkTitles } = getBreadcrumbsForProductPage({
		product,
		city: currentCity,
		lang,
	});
	const breadcrumbData = {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: linkTitles.map((_, index) => ({
			'@type': 'ListItem',
			name: linkTitles[index],
			position: index + 1,
			...(linkUrls[index] && {
				item: getHostName(linkUrls[index])
					? linkUrls[index]
					: `${getBaseUrl()}${linkUrls[index]}`,
			}),
		})),
	};

	const productUrl = `${getBaseUrl()}${product.urlSlugs[lang.toUpperCase()]}`;
	const eventData =
		slots?.slots && slots?.slots?.length
			? slots?.slots.slice(0, 10).map(inv => ({
					'@context': 'https://schema.org',
					'@type': 'Event',
					name,
					startDate: `${inv?.startDate}T${inv?.startTime}`,
					location: getLocationSchema(product),
					image: imageUrls[0],
					endDate: `${inv?.startDate}T${inv?.endTime}`,
					description: `Book ${name} tickets for ${getHumanReadableDateTime(
						inv,
					)}`,
					performer: {
						'@type': 'PerformingGroup',
						name,
					},
					offers: {
						'@type': 'Offer',
						url: productUrl,
						price: listingPrice ? listingPrice?.finalPrice : null,
						priceCurrency: listingPrice
							? listingPrice?.currencyCode
							: null,
						availability: listingPrice
							? 'http://schema.org/InStock'
							: 'http://schema.org/OutOfStock',
						itemCondition: 'http://schema.org/NewCondition',
						validFrom: '2017-01-20T16:20-08:00',
					},
			  }))
			: [];

	return [metaData, breadcrumbData, ...eventData].filter(data => data);
};
export const getLocationSchema = product => {
	const { startLocation } = product;
	const { addressLine1, addressLine2, postalCode, state, countryCode } =
		startLocation;

	return {
		'@type': 'Place',
		name: addressLine1,
		address: {
			'@type': 'PostalAddress',
			streetAddress: addressLine1,
			addressLocality: addressLine2,
			postalCode,
			addressRegion: state,
			addressCountry: countryCode,
		},
	};
};

export const getOffersSchema = ({ product, lang = 'en' }) => {
	const { listingPrice } = product;
	if (!listingPrice) {
		return null;
	}

	return {
		'@type': 'Offer',
		price: listingPrice?.finalPrice,
		priceCurrency: listingPrice?.currencyCode,
		availability: 'http://schema.org/InStock',
		itemCondition: 'http://schema.org/NewCondition',
		url: getURLSlugForEntity({ product, paramLang: lang }),
	};
};

export const getProductPageTitle = product => {
	if (!product) return null;
	const { metaTitle, name, city } = product;
	if (metaTitle) {
		return metaTitle;
	}
	const titles = [
		`${name} ${city?.displayName} | ${strings.TICKETS}, ${strings.TOURS} & ${strings.DEALS} | Headout`,
		`${name} ${city?.displayName} | ${strings.TICKETS} & ${strings.TOURS} | Headout`,
		`${name} ${city?.displayName} ${strings.TICKETS} | Headout`,
		`${name} ${city?.displayName} | Headout`,
		`${name} | Headout`,
	];
	return titles.find(x => x.length < 70) || titles[titles.length - 1];
};

export const getProductMetaDescription = product => {
	if (!product) return null;
	const { name, city } = product;
	return (
		product?.metaDescription ||
		strings.formatString(
			strings.PRODUCT_META_DESCRIPTION,
			name,
			city?.displayName,
		)
	);
};

export const htmlEscapeQuoates = str => str.replace(/\"/g, '&quot;');

export const getProductMetaTags = ({ product, paramLang }) => {
	if (!product) return null;
	const { listingPrice, name, displayTags, supportedLanguages } = product;
	let tags = [
		'<meta property="og:site_name" content="Headout" />',
		'<meta property="og:type" content="product" />',
		`<meta property="og:url" content="${getURLSlugForEntity({
			product,
		})}" />`,
		`<meta property="og:description" content="${htmlEscapeQuoates(
			getProductMetaDescription(product),
		)}" />`,
		`<meta name="twitter:description" content="${htmlEscapeQuoates(
			getProductMetaDescription(product),
		)}" />`,
		`<meta property="og:title" content="${htmlEscapeQuoates(
			getProductPageTitle(product),
		)}" />`,
		`<meta property="twitter:title" content="${htmlEscapeQuoates(
			getProductPageTitle(product),
		)}" />`,
		'<meta name="twitter:card" content="summary_large_image" />',
		'<meta name="twitter:site" content="@headout" />',
		`<meta property="og:availability" content="${
			listingPrice ? 'instock' : 'out of stock'
		}" />`,
		`<meta property="product:availability" content="${
			listingPrice ? 'instock' : 'out of stock'
		}" />`,
		`<meta property="product:category" content="${product?.primaryCollection?.displayName}" />`,
		'<meta property="product:condition" content="new" />',
		`<meta property="og:price:amount" content="${
			listingPrice ? listingPrice?.finalPrice : ''
		}" />`,
		`<meta property="og:price:currency" content="${product?.currency?.code}" />`,
		`<meta property="product:price:amount" content="${
			listingPrice ? listingPrice?.finalPrice : ''
		}" />`,
		`<meta property="product:price:currency" content="${product?.currency?.code}" />`,
		`<meta name="keywords" content="${displayTags.join(
			', ',
		)} ${getCityDisplayName(product)}, ${htmlEscapeQuoates(
			name,
		)}, tickets, discount, best price, top-rated, reviews" />`,
	];
	if (
		isProductSupportedInCurrentLanguage({
			paramLang: paramLang,
			supportedLanguages,
		}) &&
		supportedLanguages?.length > 1 // Show alt-lang, only if there's atleast one non english supported language.
	) {
		tags.push(
			`<link rel="alternate" hreflang="x-default" href="${getURLSlugForEntity(
				{
					product,
				},
			)}" />`,
		);
		tags = tags.concat(
			supportedLanguages
				.filter(
					lang =>
						!SEO_NON_INDEXABLE_LANGUAGE_CODES.includes(
							getWebPathString(lang),
						),
				)
				.map(
					lang =>
						`<link rel="alternate" hreflang="${getSEOLanguageLabel(
							lang,
						)}" href="${getURLSlugForEntity({
							product,
							paramLang: lang,
						})}" />`,
				),
		);
	}
	const { imageUploads } = product;
	const cleanedImageAlt = imageUploads?.[0]?.alt?.replaceAll('"', "'");
	if (imageUploads.length > 0) {
		const defaultImageUrl = sanitiseURLProtocol(
			imageUploads?.[0]?.url,
			'auto=compress&w=768&h=480&fit=min',
		);
		tags = tags.concat([
			`<meta property="twitter:image" content="${defaultImageUrl}" />`,
			`<meta property="og:image:url" content="${defaultImageUrl}" />`,
			`<meta property="og:image:secure_url" content="${defaultImageUrl}" />`,
			`<meta property="og:image:type" content="${getURLSlugForEntity({
				product,
			})}" />`,
			'<meta property="og:image:width" content="768" />',
			'<meta property="og:image:height" content="480" />',
			`<meta property="og:image:alt" content="${cleanedImageAlt}" />`,
		]);
	}
	return tags.reduce((tag, allTags) => `${allTags} \n ${tag}`, '');
};

export const isOneTimeEvent = product => {
	// @NOTE wrap product with Map as some function calls not passing immutable object, just plain JS object
	return product
		? product?.allTags.indexOf(TOUR_TYPE.ONE_TIME) !== -1
		: false;
};

export const getProductListingPriceValue = product => {
	const { listingPrice } = product;
	return listingPrice?.finalPrice;
};

export const getPrimaryCollectionId = product =>
	product?.primaryCollection ? product?.primaryCollection?.id : null;

export const getPrimaryCollectionName = product =>
	product?.primaryCollection ? product?.primaryCollection?.displayName : null;

export const getPrimaryCategoryId = product =>
	product?.primaryCategory?.id || null;

export const getPrimaryCategoryName = product =>
	product?.primaryCategory?.name || null;

export const getPrimarySubCategoryId = product =>
	product?.primarySubCategory?.id || null;

export const getPrimarySubCategoryName = product =>
	product?.primarySubCategory?.name || null;

export const getReviewsSchema = ({ topReviews, name }) => {
	if (!topReviews) return null;
	const reviewsSchema = [];
	topReviews.forEach(reviewDetails => {
		reviewsSchema.push(getIndividualReviewSchema(reviewDetails, name));
	});
	return reviewsSchema;
};

export const getIndividualReviewSchema = (reviewDetails, name) => {
	const { nonCustomerName, rating, reviewTime, content } = reviewDetails;
	return {
		'@type': 'Review',
		author: {
			'@type': 'Person',
			name: nonCustomerName,
		},
		datePublished: format(reviewTime, 'dd, mmmm, yyyy'),
		reviewBody: content,
		name,
		reviewRating: {
			'@type': 'Rating',
			bestRating: 5,
			ratingValue: rating,
			worstRating: 1,
		},
	};
};

export const getGroupedSelectedSeats = seatsInfo => {
	let groupedSelectedSeats = {};
	seatsInfo.forEach(seat => {
		let seatDetails = {};
		seatDetails = { ...seatDetails, count: 1, price: seat.price };
		groupedSelectedSeats = {
			...groupedSelectedSeats,
			[seat.id]: seatDetails,
		};
	});
	return groupedSelectedSeats;
};

export const getPaxDetails = ({ booking, pricing }) => {
	const { selectionMap, seatMapInfo, groupSize, selectedVariantId } = booking;
	const priceProfile = getPriceProfile(pricing, booking);
	if (!priceProfile || isComboVariant(pricing, selectedVariantId)) {
		return null;
	}
	const profileType =
		priceProfile?.priceProfileType || PROFILE_TYPE.PER_PERSON;
	let paxDetails;
	if (profileType === PROFILE_TYPE.PER_PERSON && !isSeatmap(pricing)) {
		paxDetails = getPaxPriceDetails(selectionMap, priceProfile);
	} else if (profileType === PROFILE_TYPE.PER_GROUP) {
		paxDetails = {
			groupSize,
		};
	} else {
		paxDetails = getGroupedSelectedSeats(seatMapInfo);
	}
	return paxDetails;
};

export const getStructuredFilters = filters => {
	const { POPULARITY, PRICE } = SORT_TYPE;
	const { ASC } = SORT_ORDER;
	if (filters?.['sort-type']) {
		const sortOrder = filters?.['sort-order'];
		const sortType = filters?.['sort-type'];
		let sortLabel;
		switch (sortType) {
			case POPULARITY:
				sortLabel = EN['CP_SORT_POPULARITY'];
				break;
			case PRICE:
				if (sortOrder === ASC) {
					sortLabel = EN['CP_PRICE_LOW_HIGH'];
				} else {
					sortLabel = EN['CP_PRICE_HIGH_LOW'];
				}
				break;
			default:
				sortLabel = EN['CP_OUR_RECOMMENDATION'];
				break;
		}
		return {
			isSortedFilter: true,
			sortType: sortLabel,
		};
	} else {
		let structuredFilter = {};
		let priceFilter = {};
		let timeFilter = {};
		let dateFilter = {};

		// structuring the price filter
		if (filters?.['filter-price-high']) {
			priceFilter = {
				...priceFilter,
				selected: true,
				minPrice: filters?.['filter-price-low'],
				maxPrice: filters?.['filter-price-high'],
			};
		} else {
			priceFilter = {
				...priceFilter,
				selected: false,
			};
		}

		// structuring the date filter
		if (filters?.['filter-dates[]']) {
			dateFilter = {
				...dateFilter,
				selected: true,
				datesSelected: filters?.['filter-dates[]'],
			};
		} else {
			dateFilter = {
				...dateFilter,
				selected: false,
			};
		}

		// structuring the time filter
		if (filters?.['filter-times[]']) {
			timeFilter = {
				...timeFilter,
				selected: true,
				timeSelected: filters?.['filter-times[]'],
			};
		} else {
			timeFilter = {
				...timeFilter,
				selected: false,
			};
		}

		structuredFilter = {
			...structuredFilter,
			priceFilter: priceFilter,
			timeFilter,
			dateFilter,
		};
		return structuredFilter;
	}
};

export const getStructuredTourList = (selectedDate, selectedTime, pricing) => {
	const { inventoryMap, inventoryMapByDateTime, tourMap, currency } = pricing;
	const allKeys = Object.keys(tourMap);
	const toursList = [];
	if (selectedDate && selectedTime) {
		const datedInventory = inventoryMap?.[selectedDate];
		if (selectedTime === FLEXIBLE_START_TIME) {
			const flexiTours = getFlexiTours(tourMap);
			const tourIdsWithFlexibleTime = Object.keys(flexiTours);
			Object.keys(datedInventory)
				.filter(x => tourIdsWithFlexibleTime.indexOf(String(x)) !== -1)
				.forEach(tourKey => {
					const tourId = String(tourKey);
					const inv = datedInventory?.[tourId];
					const inventoryType = tourMap?.[tourId]?.[0]?.inventoryType;
					const { price, originalPrice } = getPriceTag(
						inv?.[0],
						currency,
						inventoryType,
					);
					toursList.push({
						id: tourId,
						availability: true,
						netPrice: formatPrice(price, currency),
						originalPrice: formatPrice(originalPrice, currency),
					});
				});
		} else {
			const filteredInventoryByTime = inventoryMapByDateTime?.[
				selectedDate
			]?.[selectedTime]
				? inventoryMapByDateTime?.[selectedDate]?.[selectedTime]
				: [];
			if (filteredInventoryByTime) {
				filteredInventoryByTime.forEach(inv => {
					const tourId = String(inv?.tourId);
					const inventoryType = tourMap?.[tourId]?.[0]?.inventoryType;
					const { price, originalPrice } = getPriceTag(inv, currency);
					toursList.push({
						id: tourId,
						availability: true,
						netPrice: formatPrice(price, currency),
						originalPrice: formatPrice(originalPrice, currency),
						inventoryType,
					});
				});
			}
		}
		const availableToursKeys = toursList.map(tour => tour.id);
		const unavailableToursKeys = allKeys.filter(
			x => !availableToursKeys.includes(x),
		);
		unavailableToursKeys.forEach(id => {
			const tourId = String(id);
			toursList.push({
				id: tourId,
				availability: false,
			});
		});
	}
	return groupBy(toursList, 'id');
};

export const getStructuredTourListMobile = (selectedDate, pricing) => {
	const { inventoryMap, tourMap, currency } = pricing;
	const allKeys = Object.keys(tourMap);
	const toursList = [];
	if (selectedDate) {
		const datedInventory = inventoryMap?.[selectedDate];
		const availableKeys = Object.keys(datedInventory);
		Object.keys(datedInventory)
			.filter(x => availableKeys.indexOf(String(x)) !== -1)
			.forEach(tourKey => {
				const tourId = String(tourKey);
				const inv = datedInventory?.[tourId];
				const inventoryType = tourMap?.[tourId]?.[0]?.inventoryType;
				const { price, originalPrice } = getPriceTag(
					inv?.[0],
					currency,
				);
				toursList.push({
					id: tourId,
					availability: true,
					netPrice: formatPrice(price, currency),
					originalPrice: formatPrice(originalPrice, currency),
					inventoryType,
				});
			});
		const availableToursKeys = toursList.map(tour => tour.id);
		const unavailableToursKeys = allKeys.filter(
			x => !availableToursKeys.includes(x),
		);
		unavailableToursKeys.forEach(id => {
			const tourId = String(id);
			toursList.push({
				id: tourId,
				availability: false,
			});
		});
	}
	return groupBy(toursList, 'id');
};

export const getExtraCharges = breakup => {
	if (!breakup) return null;
	let extraCharges = 0;
	getExtraChargesList(breakup).forEach(item => {
		extraCharges += item?.value;
	});
	return extraCharges;
};

export const getProductPropertiesForConversionEvent = product => {
	const { id, name, listingPrice } = product;
	const properties = {
		id,
		name,
		productId: id, // Note: Ideally productId and productName should be removed, keeping them for backward compatibility reasons
		productName: name,
		tourGroupID: id,
		tourGroupName: name,
		currency: product?.currency?.code,
		cityCode: getTourCityCode(product),
		categoryId: product?.primaryCollection?.id,
		category: product?.primaryCollection?.displayName,
		list: product?.primaryCollection?.displayName,
		list_name: product?.primaryCollection?.displayName,
		brand: getCityDisplayName(product),
	};
	if (listingPrice) {
		const { bestDiscount, cashbackValue, cashbackType } = listingPrice;
		return {
			...properties,
			discountPercentage: bestDiscount,
			cashbackValue,
			cashbackType,
		};
	}
	return properties;
};

export const getPrimaryImageUrl = product => product?.imageUploads?.[0]?.url;

export const getTourCountryCode = product => product?.city?.country?.code;

export const getTourCityCode = product => product?.city?.code;

export const getCityDisplayName = product => product?.city?.displayName;

/*
TODO: might have to update the variable name depending on BE changes
* Note: Product FlowType is in Uppercase (product API). BOOKING_FLOW_TYPE constant or getFlowType from bookingUtils is in lowercase. Please exercise caution when making comparisons.
*/
export const getFlowType = product => product?.flowType;

export const isDigitalExperienceProduct = product =>
	product && product?.city?.code === DIGITAL_EXPERIENCE_CITY_CODE;

export const isDigitalExperienceProductCard = productCard =>
	productCard?.cityCode === DIGITAL_EXPERIENCE_CITY_CODE;

export const getCashbackString = product => {
	// show max cashbackValue available
	const { language, listingPrice } = product;

	if (!listingPrice) return null;

	const { cashbackValue, cashbackType } = listingPrice;
	if (cashbackValue && cashbackValue > 0) {
		if (cashbackType === 'ABSOLUTE') {
			const { currency } = product;
			const priceAsString = formatPrice(cashbackValue, currency);

			return strings.formatString(strings.GET_CASHBACK, priceAsString);
		} else if (cashbackType === 'PERCENTAGE') {
			const formattedCashback = getLocalizedPercentage(
				cashbackValue,
				language,
			);

			return strings.formatString(
				strings.GET_CASHBACK,
				formattedCashback,
			);
		}
	}

	return null;
};

export const getDescriptorByType = ({ descriptorType, descriptors = [] }) =>
	descriptors.find(desc => desc?.code === descriptorType);

export const getDescriptorObject = descriptor => {
	const DESCRIPTOR_MAP = getDescriptorsMap();
	return DESCRIPTOR_MAP[descriptor];
};

export const rankDescriptorList = descriptorList => {
	const rankedDescriptorList = descriptorList.sort(
		(a, b) =>
			DESCRIPTORS_RANKING_LOGIC.indexOf(a?.icon) -
			DESCRIPTORS_RANKING_LOGIC.indexOf(b?.icon),
	);
	return rankedDescriptorList;
};

export const getDescriptorList = product => {
	const { minDuration, maxDuration, descriptors } = product;
	let durationText;

	if (!minDuration || !maxDuration) {
		durationText = strings.FLEXIBLE_DURATION;
	} else {
		const durationMin = formatDurationToHoursMinutes(minDuration);
		const durationMax = formatDurationToHoursMinutes(maxDuration);
		if (minDuration === maxDuration) {
			durationText = `${durationMin}`;
		} else {
			durationText = `${durationMin} - ${durationMax}`;
		}
	}
	const descriptorList = descriptors.map(descriptor =>
		getDescriptorObject(descriptor?.code),
	);
	if (isTourGroupOpenDated(product)) {
		const ValidityDescriptor = {
			icon: 'validity',
			label: strings.EXTENDED_VALIDITY,
		};
		descriptorList.push(ValidityDescriptor);
	}
	if (
		descriptorList.filter(x => x).length > 0 &&
		!hasComboVariants(product)
	) {
		const DurationDescriptor = { icon: 'clock', label: durationText };
		descriptorList.push(DurationDescriptor);
	}
	const rankedDescriptorList = rankDescriptorList(descriptorList);
	return rankedDescriptorList.slice(0, MAX_DESCRIPTORS_DISPLAYED);
};

export const getProductCashback = product => {
	const { listingPrice } = product;
	if (!listingPrice) return null;
	const { cashbackValue, cashbackType } = listingPrice;
	if (cashbackValue && cashbackValue > 0) {
		if (cashbackType === 'ABSOLUTE') {
			const { currency } = product;
			if (!currency) return null;
			const priceAsString = formatPrice(cashbackValue, currency);
			return `${priceAsString}`;
		} else if (cashbackType === 'PERCENTAGE') {
			return `${cashbackValue}%`;
		}
	}
	return null;
};

export const getExperiencePageUrl = ({ id, lang = 'en', query = '' }) => {
	const langPrefix = `/${lang}`;
	const routeWithId = `/e-${id}`;
	return `${langPrefix}${routeWithId}${query}`;
};

export const getExperienceLinkHref = lang => {
	const langPrefix = lang ? `/[lang]` : '';
	return `${langPrefix}/e-[id]`;
};

export const getSavingsPercent = ({ originalPrice, finalPrice }) =>
	Number((((originalPrice - finalPrice) / originalPrice) * 100).toFixed(2));

export const getSavingsString = (savings, cashback, saveStringOverride) => {
	let savingsString = '';

	if (isNaN(savings) || savings < 3) return savingsString;

	if (cashback && !isNaN(cashback)) {
		const saveString = strings.formatString(
			strings.PRODUCT_CARD.SAVE,
			Math.floor(savings),
		);
		const cashbackString = strings.formatString(
			strings.PRODUCT_CARD.CASHBACK,
			cashback,
		);
		savingsString = `${saveString} + ${cashbackString}`;
	} else {
		savingsString = strings.formatString(
			saveStringOverride
				? saveStringOverride
				: strings.CMN_SAVE_UPTO_PERCENT,
			Math.floor(savings),
		);
	}

	return savingsString;
};

export const getAvailableVariants = product =>
	product?.variants?.filter(variant => !!variant?.listingPrice);

export const isMultiVariantProduct = product =>
	getAvailableVariants(product)?.length > 1;

export const hasComboVariants = product =>
	getAvailableVariants(product)?.some(variant => variant?.tours?.length > 1);

export const hasComboVariantsInPricing = pricing =>
	getAvailableVariants(pricing)?.some(variant => variant?.tours?.length > 1);

export const isMultiVariantComboProduct = product =>
	isMultiVariantProduct(product) && hasComboVariants(product);

export const getProductIdFromLocation = location => location?.query?.id;

export const getOfferBoosterLabel = offerType => {
	switch (offerType) {
		case WANDERFEST.BOOSTER_TYPE.B1G1:
			return strings.WANDERFEST.B1G1;
		case WANDERFEST.BOOSTER_TYPE.FLASH_SALE:
			return strings.WANDERFEST.FLASH_SALE;
		default:
			return null;
	}
};

export const getOfferBoosterIcon = offerType => {
	switch (offerType) {
		case WANDERFEST.BOOSTER_TYPE.B1G1:
			return WANDERFEST.LOTTIE.TAG_BOOSTER;
		case WANDERFEST.BOOSTER_TYPE.FLASH_SALE:
			return WANDERFEST.LOTTIE.DISCOUNT_BOOSTER;
		default:
			return null;
	}
};

export const getOfferBannerInfo = offerType => {
	switch (offerType) {
		case WANDERFEST.BANNER_TYPE.TYPE_1:
			return strings.WANDERFEST.B1G1_FREE;
		case WANDERFEST.BANNER_TYPE.TYPE_2:
			return strings.WANDERFEST.B1G1_FREE_EXTENDED;
		case WANDERFEST.BANNER_TYPE.TYPE_3:
			return strings.WANDERFEST.FLAT_DISCOUNT;
		case WANDERFEST.BANNER_TYPE.TYPE_4:
			return strings.WANDERFEST.FLAT_DISCOUNT_EXTENDED;
		default:
			return null;
	}
};

export const getSuffixNameFromTag = (allTags = []) => {
	const suffixProductTagObj = allTags.filter(tag =>
		tag.includes(SUFFIX_PRODUCT_NAME),
	);
	let suffixProductTag;
	if (suffixProductTagObj && suffixProductTagObj.length > 0) {
		suffixProductTag = suffixProductTagObj?.[0].match(/^SFX-(.*)$/)[1];
	}

	return suffixProductTag
		? ` - ${capitalizeFirstLetter(suffixProductTag)}`
		: '';
};

export const getProductImage = ({ product }) => {
	const imageUrl = getPrimaryImageUrl(product);

	return getImgixImageUrlFixed({
		url: imageUrl,
		width: 400,
		height: 300,
		compression: 30,
	});
};

export const productCardBoosterOrder = ({
	hasSellingOutFastBooster,
	hasFreeCancellation,
}) => {
	const constructBoosterObject = name => ({ name, utilized: false });
	const boosterOrder = {
		...(hasSellingOutFastBooster && {
			sellingOutFast: constructBoosterObject(
				strings.BOOSTERS.SELLING_OUT_FAST,
			),
		}),
		...(hasFreeCancellation && {
			freeCancellation: constructBoosterObject(strings.PPD_FREE_CANCEL),
		}),
	};
	return boosterOrder
		? Object.values(boosterOrder).map(booster => booster.name)
		: [];
};

export const getBookPageInstructions = product =>
	product?.selectPageInstructions;

export const getBreadcrumbsForProductPage = ({ product, city, lang }) => {
	const apiLang = getApiString(lang);
	const {
		urlSlugs: cityUrlSlugs,
		displayName: cityDisplayName,
		cityCode,
	} = city;
	const { primaryCategory, primarySubCategory, collectionsFromRoot } =
		product;
	const linkUrl = collection =>
		`${getBaseUrl()}${collection?.urlSlugs?.[apiLang]}`;

	let linkTexts = [strings.BREADCRUMB_HOME, cityDisplayName],
		linkTitles = [
			strings.BREADCRUMB_HOME,
			strings.formatString(strings.THINGS_TO_DO_IN_CITY, cityDisplayName),
		],
		linkUrls = [
			getGlobalPageUrlAsPath(lang),
			getCityUrlAsPath({ urlSlugs: cityUrlSlugs, lang }),
		],
		linkTypes = ['Home Page', 'City Page'];

	if (primaryCategory) {
		if (primaryCategory?.displayName === TICKETS_CATEGORY) {
			linkTexts = linkTexts.concat([strings.TOURIST_ATTRACTIONS]);
			linkTitles = linkTitles.concat([
				strings.formatString(
					strings.CITY_TOURIST_ATTRACTIONS,
					cityDisplayName,
				),
			]);
			linkUrls = linkUrls.concat([
				getAllAttractionsAsPath({ lang, cityCode }),
			]);
			linkTypes.push('Attractions Page');
		}

		linkTexts = linkTexts.concat([
			primaryCategory?.displayName,
			primarySubCategory?.displayName,
		]);
		linkTitles = linkTitles.concat([
			primaryCategory?.heading,
			primarySubCategory?.heading,
		]);
		linkUrls = linkUrls.concat([
			linkUrl(primaryCategory),
			linkUrl(primarySubCategory),
		]);
		linkTypes = linkTypes.concat(['Category Page', 'Sub-Category Page']);
	}

	if (collectionsFromRoot.length > 0) {
		linkTexts = linkTexts.concat(
			collectionsFromRoot.map(collection => collection?.displayName),
		);
		linkTitles = linkTitles.concat(
			collectionsFromRoot.map(collection => collection?.displayName),
		);
		linkUrls = linkUrls.concat(
			collectionsFromRoot.map(collection =>
				// don't link if the collection is not active.
				collection.active ? linkUrl(collection) : '',
			),
		);
		linkTypes = linkTypes.concat(
			collectionsFromRoot.map(() => 'Collection Page'),
		);
	}

	return { linkUrls, linkTexts, linkTitles, linkTypes };
};

export const getCancellationPolicyString = ({
	cancellationPolicy = {},
	reschedulePolicy = {},
	ticketValidity = {},
	isBookingFlow = false,
	booking,
	bookingId,
}) => {
	const { cancellable, cancellableUpTo: cancellableUptoMinutes } =
		cancellationPolicy;
	const { reschedulable, reschedulableUpTo: reschedulableUptoMinutes } =
		reschedulePolicy;
	const {
		ticketValidityType: validityType,
		ticketValidityUntilDate: validUptoDate,
		ticketValidityUntilDaysFromPurchase: validUptoDays,
	} = ticketValidity;

	const isValidUptoMonths = validUptoDays >= 60; // show validity in months if n(months) >= 2
	const validUptoMonths = isValidUptoMonths
		? parseInt(validUptoDays / 30)
		: 0;
	const cancellableUptoHours = getDurationInHours(cancellableUptoMinutes);
	const reschedulableUptoHours = getDurationInHours(reschedulableUptoMinutes);
	const formattedValidUptoDate = isDateValid(validUptoDate)
		? moment(validUptoDate).format('D MMM, YYYY')
		: null;

	let amendableTime, amendableDate;
	if (booking) {
		const isCombos = bookingId && booking?.comboSelections;
		const { selectedDate, selectedTime } = booking;
		let selectedTourDate, selectedTourTime;

		// Select the bookingId with the strictest policy for combos for showing date & time
		if (isCombos) {
			({ selectedTourDate, selectedTourTime } =
				Object.values(booking?.comboSelections).filter(
					booking => booking.bookingId === Number(bookingId),
				)?.[0] ?? {});
		}

		const { time, date, month, year } = getCancellationDayAndTime({
			selectedDate: isCombos ? selectedTourDate : selectedDate,
			selectedTime: isCombos ? selectedTourTime : selectedTime,
			durationInHours: cancellable
				? cancellableUptoHours
				: reschedulableUptoHours,
		});
		amendableTime = time;
		amendableDate = moment(`${date} ${month}, ${year}`).format(
			'MMM DD, YYYY',
		);
	}

	if (!cancellable && !reschedulable) {
		switch (validityType) {
			case VALIDITY_TYPES.UNTIL_DATE:
				return strings.formatString(
					strings.CANCELLATION_POLICY.VALID_UNTIL_DATE,
					formattedValidUptoDate,
				);
			case VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE:
				return isValidUptoMonths
					? strings.formatString(
							strings.CANCELLATION_POLICY
								.VALID_WITHIN_NEXT_MONTHS,
							validUptoMonths,
					  )
					: strings.formatString(
							strings.CANCELLATION_POLICY.VALID_WITHIN_NEXT_DAYS,
							validUptoDays,
					  );
			case VALIDITY_TYPES.EXTENDABLE_BUT_UNKNOWN:
				return strings.CANCELLATION_POLICY
					.EXTENDED_BUT_UNKNOWN_VALIDITY;
			default:
				return strings.CANCELLATION_POLICY
					.NON_CANCELLABLE_NON_RESCHEDULABLE;
		}
	} else if (!cancellable && reschedulable) {
		return !isBookingFlow
			? strings.formatString(
					strings.CANCELLATION_POLICY
						.NON_CANCELLABLE_BUT_RESCHEDULABLE,
					reschedulableUptoHours,
			  )
			: strings.formatString(
					strings.CANCELLATION_POLICY
						.NON_CANCELLABLE_BUT_RESCHEDULABLE_BEFORE_TIME,
					amendableTime,
					amendableDate,
			  );
	} else {
		let preBookingCancellationString;
		if (cancellableUptoHours === 0)
			preBookingCancellationString =
				strings.FREE_CANCELLATION_BANNER.CANCELLATION_ANYTIME;
		else if (cancellableUptoHours <= 72)
			preBookingCancellationString = strings.formatString(
				strings.CANCELLATION_POLICY.CANCELLABLE_HOURS,
				cancellableUptoHours,
			);
		else
			preBookingCancellationString = strings.formatString(
				strings.CANCELLATION_POLICY.CANCELLABLE_DAYS,
				getDurationInDays(cancellableUptoMinutes),
			);
		return !isBookingFlow
			? preBookingCancellationString
			: strings.formatString(
					strings.CANCELLATION_POLICY.CANCELLABLE_UNTIL_TIME,
					amendableTime,
					amendableDate,
			  );
	}
};

export const getCancellationPolicyContent = ({
	cancellationPolicy,
	reschedulePolicy,
	ticketValidity,
	isBookingFlow = false,
	booking = {},
	bookingId = null,
}) => `
	<h2>${strings.CANCELLATION_POLICY_HEADING}</h2>
	<p>${getCancellationPolicyString({
		cancellationPolicy,
		reschedulePolicy,
		ticketValidity,
		isBookingFlow,
		booking,
		bookingId,
	})}</p>`;

export const getTicketValidityString = ({ ticketValidity = {} }) => {
	const {
		ticketValidityType: validityType,
		ticketValidityUntilDate: validUptoDate,
		ticketValidityUntilDaysFromPurchase: validUptoDays,
	} = ticketValidity;

	if (!validityType || validityType === VALIDITY_TYPES.NOT_EXTENDABLE)
		return '';

	const isValidUptoMonths = validUptoDays >= 60; // Show validity in months if n(months) >= 2
	const validUptoMonths = isValidUptoMonths
		? parseInt(validUptoDays / 30)
		: 0;
	const formattedValidUptoDate = isDateValid(validUptoDate)
		? moment(validUptoDate).format('D MMM, YYYY')
		: null;

	switch (validityType) {
		case VALIDITY_TYPES.UNTIL_DATE:
			return strings.formatString(
				strings.VALIDITY.UNTIL_DATE,
				formattedValidUptoDate,
			);
		case VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE:
			return isValidUptoMonths
				? strings.formatString(
						strings.VALIDITY.UNTIL_MONTHS_FROM_PURCHASE,
						validUptoMonths,
				  )
				: strings.formatString(
						strings.VALIDITY.UNTIL_DAYS_FROM_PURCHASE,
						validUptoDays,
				  );
		default:
			return strings.VALIDITY.EXTENDED_BUT_UNKNOWN_VALIDITY;
	}
};

export const getTicketValidityContent = ({ ticketValidity = {} }) => {
	const { ticketValidityType: validityType } = ticketValidity;

	if (!validityType || validityType === VALIDITY_TYPES.NOT_EXTENDABLE)
		return null;

	return `
	<h2>${strings.VALIDITY.HEADING}</h2>
	<p>${getTicketValidityString({ ticketValidity })}</p>`;
};

export const getFormattedValidUntilDate = ({
	ticketValidity,
	creationDateTime,
}) => {
	const {
		ticketValidityType: validityType,
		ticketValidityUntilDate: validUptoDate,
		ticketValidityUntilDaysFromPurchase,
	} = ticketValidity;
	const validUptoDays = ticketValidityUntilDaysFromPurchase ?? 0;

	return validityType === VALIDITY_TYPES.UNTIL_DATE
		? moment(validUptoDate).format('D MMM, YYYY')
		: moment(addDay(creationDateTime, validUptoDays)).format('D MMM, YYYY');
};

export const getOpenDatedValidity = ({
	checkoutMetadata,
	selectedTourId,
	experienceTimeZone,
}) => {
	const ticketValidity = getTicketValidityByTourId({
		checkoutMetadata,
		tourId: selectedTourId,
	});
	const { ticketValidityType: validityType } = ticketValidity;
	if (
		validityType === VALIDITY_TYPES.UNTIL_DATE ||
		validityType === VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE
	)
		return strings.formatString(
			strings.VALIDITY.VALID_UNTIL,
			getFormattedValidUntilDate({
				ticketValidity,
				creationDateTime: getCurrentDateInTimezone(experienceTimeZone),
			}),
		);
	else return '';
};

export const getNextAvailableDateInHumanReadableFormat = ({
	nextAvailableDate,
	lang,
}) => {
	const today = moment().format('YYYY-MM-DD');
	const tomorrow = moment().add(1, 'days').format('YYYY-MM-DD');

	switch (true) {
		case nextAvailableDate === today:
			return strings.VPDB_TODAY;
		case nextAvailableDate === tomorrow:
			return strings.VPDB_TOM;
		default:
			return getMomentLocaleAndHumanReadableDate(nextAvailableDate, lang);
	}
};

export const getIsGpMotors = tgid => {
	if (GP_MOTORS_TGIDS.includes(Number(tgid))) return true;

	return false;
};

export const checkIfWanderfestDropProduct = tgid =>
	WANDERFEST.DROP_TGIDS.includes(String(tgid));
