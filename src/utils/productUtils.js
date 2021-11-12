import { fromJS, List, Map } from 'immutable';
import {
	CLUBBED_SAFETY_TAGS,
	DEFAULT_SAFETY_TYPES,
	DIGITAL_EXPERIENCE_CITY_CODE,
	FLEXIBLE_START_TIME,
	getDescriptorsMap,
	PRODUCT_TAG_TYPE,
	PROFILE_TYPE,
	SAFETY_DETAILS_TYPE,
	SEO_NON_INDEXABLE_LANGUAGE_CODES,
	SUFFIX_PRODUCT_NAME,
	TOUR_TYPE,
	VARIABLE_DESCRIPTORS,
	SORT_ORDER,
	SORT_TYPE,
	COOKIE,
} from 'Constants/constants';
/* Constants */
import { EN } from 'Static/labels/english';
import { formatPrice, getFirstOccurringDate, htmlToString } from './gen';
import {
	format,
	formatDurationToHoursMinutes,
	getHumanReadableDateTime,
	localDateToJsDate,
} from './dateUtils';
import { strings } from 'Constants/strings';
import { getFlexiTours, isComboVariant, isSeatmap } from './bookingFlowUtils';
import { getPriceProfile } from './bookingUtils';
import { getPaxPriceDetails, getPriceTag } from './pricingUtils';
import { getExtraChargesList } from './breakupUtils';
import { isAffiliate } from './conciergeUtils';
import {
	getApiString,
	getBaseUrl,
	getSEOLanguageLabel,
	getWebPathString,
} from './urlUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import { getImgixImageUrlFixed } from 'Utils/imageUtils';
import { getLocalizedPercentage } from 'Utils/localizationUtils';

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
	isAmp = false,
}) => {
	if (!product) return null;
	const { supportedLanguages } = product;
	const apiLang = isProductSupportedInCurrentLanguage({
		paramLang: paramLang,
		supportedLanguages,
	})
		? getApiString(paramLang)
		: 'EN';
	const productUrl = product.getIn(['urlSlugs', apiLang]);
	const ampQueryParam = isAmp ? '?amp=1' : '';
	return `${relative ? '' : getBaseUrl()}${productUrl}${ampQueryParam}`;
};

export const getAlternateURL = ({
	product,
	paramLang,
	relative = false,
	isAmp = false,
}) => {
	if (!product) return null;
	const productUrl = product.get('url');
	const canonicalUrl = product.get('canonicalUrl');
	const langPrefix =
		paramLang && paramLang.toUpperCase() !== 'EN'
			? `/${paramLang.toLowerCase()}`
			: '';
	const ampQueryParam = isAmp ? '?amp=1' : '';
	return `${relative ? '' : getBaseUrl()}${langPrefix}${
		canonicalUrl || productUrl
	}${ampQueryParam}`;
};

export const isNoIndex = ({
	product,
	paramLang = 'en',
	isCityDiscoverable,
}) => {
	if (!product) return false;
	if (!isCityDiscoverable) return true;
	const { noIndex } = product;
	if (noIndex === true) return true;
	return false;
};

export const isProductSupportedInCurrentLanguage = ({
	paramLang = 'en',
	supportedLanguages,
}) => {
	if (supportedLanguages.contains(getApiString(paramLang))) return true;
	return false;
};

export const getProductCardClickAmpUrl = productCard => {
	const { tourGroupUrl } = productCard;
	return `${tourGroupUrl}?amp=1`;
};

export const isBroadwayProduct = productCard => {
	const { allTags } = productCard;
	return allTags.filter(x => x.includes('BROAD')).size > 0;
};

export const isSafetyDetailsExists = (tags, isImmutable = true) => {
	return isImmutable
		? tags?.filter(x => x.includes('SAFETY')).size > 0
		: tags?.filter(x => x.includes('SAFETY')).length > 0;
};

export const ifProductIncludesSafetyDetails = products => {
	return products.some(product =>
		isSafetyDetailsExists(product.allTags, false),
	);
};

export const getFilteredSafetyTags = allTags => {
	const tags = [...allTags.toJS()];
	if (!isSafetyDetailsExists(tags, false)) {
		return DEFAULT_SAFETY_TYPES;
	}

	if (
		tags?.includes(SAFETY_DETAILS_TYPE.SAFETY_RESTRICTED_CAPACITY) &&
		tags?.includes(SAFETY_DETAILS_TYPE.SAFETY_SOCIAL_DISTANCING)
	) {
		tags.splice(
			tags.indexOf(SAFETY_DETAILS_TYPE.SAFETY_SOCIAL_DISTANCING),
			1,
		);
	}
	for (let [_key, value] of Object.entries(CLUBBED_SAFETY_TAGS)) {
		if (tags?.includes(value[0]) && tags?.includes(value[1])) {
			tags.splice(tags.indexOf(value[0]), 1);
			tags.splice(tags.indexOf(value[1]), 1);
			tags.push(value[2]);
		}
	}
	return tags;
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
				tours
					.filter(
						tour =>
							Number(tour.get('id')) === Number(selectedTourId),
					)
					.getIn([0, 'discountedFutureExpiry']),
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
	const entitySlug = productCard.getIn([
		'urlSlugs',
		getApiString(currentLang),
	]);

	return `${withBase ? getBaseUrl() : ''}${entitySlug}`;
};

export const getReviewsPageUrl = ({ product, paramLang, withBase = false }) => {
	if (!product) return null;
	const langPrefix = paramLang && paramLang !== 'en' ? `/${paramLang}` : '';
	return `${withBase ? getBaseUrl() : ''}${langPrefix}${product
		.get('url')
		.replace(/\/tour\//, '/reviews/')}`;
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
		imageUploads: image,
		summary: description,
		collectionsFromRoot,
		city,
		listingPrice,
		reviewsDetails,
		topReviews,
		shortSummary,
	} = product;
	const imageUrls = [];
	for (const imgObject of image) {
		const imageUrl = imgObject.get('url');
		imageUrls.push(
			`${
				imageUrl.indexOf('https:') < 0 ? 'https:' : ''
			}${imageUrl}?auto=compress&w=768&h=480&fit=min`,
		);
	}
	const imageUrl = image.size
		? `https:${image.getIn(['0', 'url'])}?auto=compress&w=768&h=480&fit=min`
		: '';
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
			image: imageUrls,
			description: shortSummary,
			sku,
			productID: sku,
			offers: getOffersSchema({ product, lang }),
		};

		// Adding AggregateRating as a part of StructuredData
		if (reviewsDetails) {
			const {
				reviewsCount,
				averageRating,
				ratingsCount,
			} = reviewsDetails;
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
	const breadcrumbData = {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: [
			{
				'@type': 'ListItem',
				position: 1,
				item: {
					'@id': `${getBaseUrl()}${currentCity.getIn([
						'urlSlugs',
						getApiString(lang),
					])}`,
					name: city.get('displayName'),
					image: city.get('imageUrl'),
				},
			},
		].concat(
			collectionsFromRoot
				.map((category, index) => {
					return {
						'@type': 'ListItem',
						position: index + 2, // start from 2 here since cityName is at pos. 1
						item: {
							'@id': `${getBaseUrl()}${category.getIn([
								'urlSlugs',
								getApiString(lang),
							])}`,
							name: category.get('displayName'),
							image: `https:${category.get('cardImageUrl')}`,
						},
					};
				})
				.toJS(),
		),
	};

	const eventData =
		slots.get('slots') && slots.get('slots').size
			? slots
					.get('slots')
					.take(10)
					.map(inv => ({
						'@context': 'https://schema.org',
						'@type': 'Event',
						name,
						startDate: `${inv.get('startDate')}T${inv.get(
							'startTime',
						)}`,
						location: getLocationSchema(product),
						image: imageUrl,
						endDate: `${inv.get('startDate')}T${inv.get(
							'endTime',
						)}`,
						description: `Book ${name} tickets for ${getHumanReadableDateTime(
							inv,
						)}`,
						performer: {
							'@type': 'PerformingGroup',
							name,
						},
						offers: {
							'@type': 'Offer',
							url: `${getBaseUrl()}/e-/${sku}?date=${inv.get(
								'startDate',
							)}&time=${inv.get('startTime')}`,
							price: listingPrice
								? listingPrice.get('finalPrice')
								: null,
							priceCurrency: listingPrice
								? listingPrice.get('currencyCode')
								: null,
							availability: listingPrice
								? 'http://schema.org/InStock'
								: 'http://schema.org/OutOfStock',
							itemCondition: 'http://schema.org/NewCondition',
							validFrom: '2017-01-20T16:20-08:00',
						},
					}))
					.toJS()
			: [];

	return [metaData, breadcrumbData, ...eventData].filter(data => data);
};

export const getLocationSchema = product => {
	const { startLocation } = product;
	const {
		addressLine1,
		addressLine2,
		postalCode,
		state,
		countryCode,
	} = startLocation;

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
		price: listingPrice.get('finalPrice'),
		priceCurrency: listingPrice.get('currencyCode'),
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
	const titles = List.of(
		`${name} ${city.get('displayName')} | ${strings.TICKETS}, ${
			strings.TOURS
		} & ${strings.DEALS} | Headout`,
		`${name} ${city.get('displayName')} | ${strings.TICKETS} & ${
			strings.TOURS
		} | Headout`,
		`${name} ${city.get('displayName')} ${strings.TICKETS} | Headout`,
		`${name} ${city.get('displayName')} | Headout`,
		`${name} | Headout`,
	);
	return titles.find(x => x.length < 70) || titles.last();
};

export const getProductMetaDescription = product => {
	if (!product) return null;
	const { name, city } = product;
	return (
		product.get('metaDescription') ||
		strings.formatString(
			strings.PRODUCT_META_DESCRIPTION,
			name,
			city.get('displayName'),
		)
	);
};

export const getProductMetaTags = ({ product, isAmp = false, paramLang }) => {
	if (!product) return null;
	const { listingPrice, name, displayTags, supportedLanguages } = product;
	let tags = [
		'<meta property="og:site_name" content="Headout" />',
		'<meta property="og:type" content="product" />',
		`<meta property="og:url" content="${getURLSlugForEntity({
			product,
			isAmp,
		})}" />`,
		`<meta property="og:description" content="${getProductMetaDescription(
			product,
		)}" />`,
		`<meta name="twitter:description" content="${getProductMetaDescription(
			product,
		)}" />`,
		`<meta property="og:title" content="${getProductPageTitle(
			product,
		)}" />`,
		`<meta property="twitter:title" content="${getProductPageTitle(
			product,
		)}" />`,
		'<meta name="twitter:card" content="summary_large_image" />',
		'<meta name="twitter:site" content="@headout" />',
		`<meta property="og:availability" content="${
			listingPrice ? 'instock' : 'out of stock'
		}" />`,
		`<meta property="product:availability" content="${
			listingPrice ? 'instock' : 'out of stock'
		}" />`,
		`<meta property="product:category" content="${product.getIn([
			'primaryCollection',
			'displayName',
		])}" />`,
		'<meta property="product:condition" content="new" />',
		`<meta property="og:price:amount" content="${
			listingPrice ? listingPrice.get('finalPrice') : ''
		}" />`,
		`<meta property="og:price:currency" content="${product.getIn([
			'currency',
			'code',
		])}" />`,
		`<meta property="product:price:amount" content="${
			listingPrice ? listingPrice.get('finalPrice') : ''
		}" />`,
		`<meta property="product:price:currency" content="${product.getIn([
			'currency',
			'code',
		])}" />`,
		`<meta name="keywords" content="${displayTags.join(
			', ',
		)} ${getCityDisplayName(
			product,
		)}, ${name}, tickets, discount, best price, top-rated, reviews" />`,
	];
	if (
		isProductSupportedInCurrentLanguage({
			paramLang: paramLang,
			supportedLanguages,
		})
	) {
		tags.push(
			`<link rel="alternate" hreflang="x-default" href="${getURLSlugForEntity(
				{
					product,
					isAmp,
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
							isAmp,
						})}" />`,
				)
				.toArray(),
		);
	}
	const { imageUploads: image } = product;
	if (image.size > 0) {
		tags = tags.concat([
			`<meta property="twitter:image" content="https:${image.getIn([
				'0',
				'url',
			])}?auto=compress&w=768&h=480&fit=min" />`,
			`<meta property="og:image:url" content="https:${image.getIn([
				'0',
				'url',
			])}?auto=compress&w=768&h=480&fit=min" />`,
			`<meta property="og:image:secure_url" content="https:${image.getIn([
				'0',
				'url',
			])}?auto=compress&w=768&h=480&fit=min" />`,
			`<meta property="og:image:type" content="${getURLSlugForEntity({
				product,
				isAmp,
			})}" />`,
			'<meta property="og:image:width" content="768" />',
			'<meta property="og:image:height" content="480" />',
			`<meta property="og:image:alt" content="${image.getIn([
				'0',
				'alt',
			])}" />`,
		]);
	}
	return tags.reduce((tag, allTags) => `${allTags} \n ${tag}`, '');
};

export const isOneTimeEvent = product => {
	// @NOTE wrap product with Map as some function calls not passing immutable object, just plain JS object
	return product
		? new Map(product).get('allTags').indexOf(TOUR_TYPE.ONE_TIME) !== -1
		: false;
};

export const getProductListingPriceValue = product => {
	const { listingPrice } = product;
	return listingPrice.get('finalPrice');
};

export const getPrimaryCollectionId = product =>
	product?.get('primaryCollection')?.get('id') || null;

export const getPrimaryCollectionName = product =>
	product?.get('primaryCollection')?.get('displayName') || null;

export const getPrimaryCategoryId = product =>
	product?.get('primaryCategory')?.get('id') || null;

export const getPrimaryCategoryName = product =>
	product?.get('primaryCategory')?.get('name') || null;

export const getPrimarySubCategoryId = product =>
	product?.get('primarySubCategory')?.get('id') || null;

export const getPrimarySubCategoryName = product =>
	product?.get('primarySubCategory')?.get('name') || null;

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
	let groupedSelectedSeats = new Map({});
	seatsInfo.forEach(seat => {
		let seatDetails = new Map({});
		seatDetails = seatDetails.set('count', 1).set('price', seat.price);
		groupedSelectedSeats = groupedSelectedSeats.set(seat.id, seatDetails);
	});
	return groupedSelectedSeats.toJS();
};

export const getPaxDetails = ({ booking, pricing }) => {
	const { selectionMap, seatMapInfo, groupSize, selectedVariantId } = booking;
	const priceProfile = getPriceProfile(pricing, booking);
	if (!priceProfile || isComboVariant(pricing, selectedVariantId)) {
		return null;
	}
	const profileType = priceProfile.get('type');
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
	const { POPULARITY, PRICE, RECOMMENDED } = SORT_TYPE;
	const { ASC } = SORT_ORDER;
	if (filters.get('sort-type')) {
		const sortOrder = filters.get('sort-order');
		const sortType = filters.get('sort-type');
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
		return fromJS({
			isSortedFilter: true,
			sortType: sortLabel,
		});
	} else {
		let structuredFilter = new Map({});
		let priceFilter = new Map({});
		let timeFilter = new Map({});
		let dateFilter = new Map({});

		// structuring the price filter
		if (filters.get('filter-price-high')) {
			priceFilter = priceFilter
				.set('selected', true)
				.set('minPrice', filters.get('filter-price-low'))
				.set('maxPrice', filters.get('filter-price-high'));
		} else {
			priceFilter = priceFilter.set('selected', false);
		}

		// structuring the date filter
		if (filters.get('filter-dates[]')) {
			dateFilter = dateFilter
				.set('selected', true)
				.set('datesSelected', filters.get('filter-dates[]'));
		} else {
			dateFilter = dateFilter.set('selected', false);
		}

		// structuring the time filter
		if (filters.get('filter-times[]')) {
			timeFilter = timeFilter
				.set('selected', true)
				.set('timeSelected', filters.get('filter-times[]'));
		} else {
			timeFilter = timeFilter.set('selected', false);
		}

		structuredFilter = structuredFilter
			.set('priceFilter', priceFilter)
			.set('timeFilter', timeFilter)
			.set('dateFilter', dateFilter);
		return structuredFilter;
	}
};

export const getStructuredTourList = (selectedDate, selectedTime, pricing) => {
	const {
		inventoryMap,
		inventoryMapByDateTime,
		tourMap,
		priceProfileMap,
		currency,
	} = pricing;
	const allKeys = tourMap.keySeq().toArray();
	const toursList = [];
	if (selectedDate && selectedTime) {
		const datedInventory = inventoryMap.get(selectedDate);
		if (selectedTime === FLEXIBLE_START_TIME) {
			const flexiTours = getFlexiTours(tourMap);
			const tourIdsWithFlexibleTime = flexiTours.keySeq().toArray();
			datedInventory
				.filter(
					x =>
						tourIdsWithFlexibleTime.indexOf(
							String(x.getIn([0, 'tourId'])),
						) !== -1,
				)
				.forEach(inv => {
					const tourId = String(inv.getIn([0, 'tourId']));
					const inventoryType = tourMap.getIn([
						tourId,
						0,
						'inventoryType',
					]);
					const { price, originalPrice } = getPriceTag(
						inv.get(0),
						priceProfileMap,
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
			const filteredInventoryByTime = inventoryMapByDateTime.hasIn([
				selectedDate,
				selectedTime,
			])
				? inventoryMapByDateTime.getIn([selectedDate, selectedTime])
				: new List();
			if (filteredInventoryByTime) {
				filteredInventoryByTime.forEach(inv => {
					const tourId = String(inv.get('tourId'));
					const inventoryType = tourMap.getIn([
						tourId,
						0,
						'inventoryType',
					]);
					const { price, originalPrice } = getPriceTag(
						inv,
						priceProfileMap,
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
	return fromJS(toursList)
		.groupBy(x => x.get('id'))
		.toJS();
};

export const getStructuredTourListMobile = (selectedDate, pricing) => {
	const { inventoryMap, tourMap, priceProfileMap, currency } = pricing;
	const allKeys = tourMap.keySeq().toArray();
	const toursList = [];
	if (selectedDate) {
		const datedInventory = inventoryMap.get(selectedDate);
		const availableKeys = datedInventory.keySeq().toArray();
		datedInventory
			.filter(
				x =>
					availableKeys.indexOf(String(x.getIn([0, 'tourId']))) !==
					-1,
			)
			.forEach(inv => {
				const tourId = String(inv.getIn([0, 'tourId']));
				const inventoryType = tourMap.getIn([
					tourId,
					0,
					'inventoryType',
				]);
				const { price, originalPrice } = getPriceTag(
					inv.get(0),
					priceProfileMap,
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
	return fromJS(toursList)
		.groupBy(x => x.get('id'))
		.toJS();
};

export const getExtraCharges = breakup => {
	if (!breakup) return null;
	let extraCharges = 0;
	getExtraChargesList(breakup).forEach(item => {
		extraCharges += item.get('value');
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
		currency: product.getIn(['currency', 'code']),
		cityCode: getTourCityCode(product),
		categoryId: product.getIn(['primaryCollection', 'id']),
		category: product.getIn(['primaryCollection', 'displayName']),
		list: product.getIn(['primaryCollection', 'displayName']),
		list_name: product.getIn(['primaryCollection', 'displayName']),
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

export const getPrimaryImageUrl = product =>
	product?.getIn(['imageUploads', 0, 'url']);

export const getTourCountryCode = product =>
	product.getIn(['city', 'country', 'code']);

export const getTourCityCode = product => product?.getIn(['city', 'code']);

export const getCityDisplayName = product =>
	product.getIn(['city', 'displayName']);

export const isDigitalExperienceProduct = product =>
	product && product.getIn(['city', 'code']) === DIGITAL_EXPERIENCE_CITY_CODE;

export const isDigitalExperienceProductCard = productCard =>
	productCard.getIn(['cityCode']) === DIGITAL_EXPERIENCE_CITY_CODE;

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

export const getDescriptorByType = ({
	descriptorType,
	descriptors = new List(),
}) => descriptors.find(desc => desc.get('code') === descriptorType);

export const getDescriptorObject = descriptor => {
	const DESCRIPTOR_MAP = getDescriptorsMap();
	if (descriptor.includes(VARIABLE_DESCRIPTORS.GROUP_SIZE)) {
		const count = /\d+/.exec(descriptor);
		const { label, icon } = DESCRIPTOR_MAP[VARIABLE_DESCRIPTORS.GROUP_SIZE];
		return {
			label: strings.formatString(label, count),
			icon,
		};
	}
	return DESCRIPTOR_MAP[descriptor];
};

export const getDescriptorList = (product, cookies) => {
	const { flexiDate, minDuration, maxDuration, descriptors } = product;
	const cashbackText = !isAffiliate(cookies)
		? getCashbackString(product)
		: null;
	let durationText;
	if (!minDuration || !maxDuration) {
		durationText = strings.PPD_FLEXI_HOURS;
	} else {
		const durationMin = formatDurationToHoursMinutes(minDuration);
		const durationMax = formatDurationToHoursMinutes(maxDuration);
		if (minDuration === maxDuration) {
			durationText = `${durationMin}`;
		} else {
			durationText = `${durationMin} - ${durationMax}`;
		}
	}
	const flexiDateDescriptor = flexiDate
		? { icon: 'flexidate', label: strings.PPD_FLEXI_DATE }
		: null;
	const cashbackDescriptor = cashbackText
		? { icon: 'wallet', label: cashbackText }
		: null;
	const descriptorList = descriptors
		.map(descriptor => getDescriptorObject(descriptor.get('code')))
		.toJS()
		.concat([flexiDateDescriptor, cashbackDescriptor]);
	if (
		descriptorList.filter(x => x).length > 0 &&
		!hasComboVariants(product)
	) {
		const DurationDescriptor = { icon: 'clock', label: durationText };
		descriptorList.push(DurationDescriptor);
	}

	return new List(descriptorList);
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
	((originalPrice - finalPrice) / originalPrice) * 100;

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
	product?.get('variants')?.filter(variant => !!variant.get('listingPrice'));

export const isMultiVariantProduct = product =>
	getAvailableVariants(product)?.size > 1;

export const hasComboVariants = product =>
	getAvailableVariants(product)?.some(
		variant => variant.get('tours')?.size > 1,
	);

export const hasComboVariantsInPricing = pricing =>
	getAvailableVariants(pricing)
		.get('variants')
		?.some(variant => variant.get('tours')?.size > 1);

export const isMultiVariantComboProduct = product =>
	isMultiVariantProduct(product) && hasComboVariants(product);

export const getProductIdFromLocation = location => location?.query?.id;

export const getSuffixNameFromTag = (allTags = []) => {
	const suffixProductTagObj = allTags.filter(tag =>
		tag.includes(SUFFIX_PRODUCT_NAME),
	);
	let suffixProductTag;
	if (suffixProductTagObj && suffixProductTagObj.size > 0) {
		suffixProductTag = suffixProductTagObj.get('0').match(/^SFX-(.*)$/)[1];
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
