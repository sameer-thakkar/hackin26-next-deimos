import React from 'react';

import ProductCard from 'Components/common/productCardComponent';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { getSearchSessionId } from 'Utils/searchSession';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { ANALYTICS_ENTITY_TYPE } from 'Constants/constants';

type SearchProductProps = {
	id: number;
	imageURL: string;
	clickUrl: string;
	cardIndex: number;
	eagerLoadFirstImage?: boolean;
	query: string;
	resultType: string;
};

const isMobile = !PlatformUtils.isDesktop();
const SearchProductCard = ({
	id,
	clickUrl,
	imageURL,
	cardIndex,
	eagerLoadFirstImage = false,
	query,
	resultType,
	...otherProps
}: SearchProductProps) => {
	const sendSearchCardAnalytics = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.RESULT_CLICKED,
			Query: query,
			[ANALYTICS_PROPERTIES.RESULT_TYPE]: resultType,
			[ANALYTICS_PROPERTIES.SEARCH_SESSION_ID]: getSearchSessionId(),
			[ANALYTICS_PROPERTIES.ENTITY_TYPE]: ANALYTICS_ENTITY_TYPE.PRODUCT,
			[ANALYTICS_PROPERTIES.ENTITY_ID]: id,
			[ANALYTICS_PROPERTIES.RESULT_RANK]: cardIndex + 1,
		});
	};

	return (
		<ProductCard
			id={id}
			cardIndex={cardIndex}
			priority={eagerLoadFirstImage && cardIndex === 0}
			fullWidthCards={isMobile}
			showUpdatedProductCard
			cardData={{
				clickEvent: sendSearchCardAnalytics,
				productURL: clickUrl,
				imageUrl: imageURL,
				...otherProps,
			}}
		/>
	);
};

export default SearchProductCard;
