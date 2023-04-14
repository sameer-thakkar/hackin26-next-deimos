import React from 'react';

import ProductCard from 'Components/common/productCardComponent';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

type SearchProductProps = {
	imageURL: string;
	clickUrl: string;
	cardIndex: number;
	eagerLoadFirstImage?: boolean;
	query: string;
	resultType: string;
};

const isMobile = !PlatformUtils.isDesktop();
const SearchProductCard = ({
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
		});
	};

	return (
		<ProductCard
			// @ts-expect-error TS(2769): No overload matches this call.
			cardIndex={cardIndex}
			priority={eagerLoadFirstImage && cardIndex === 0}
			fullWidthCards={isMobile}
			renderImageInServer={false}
			searchCardData={{
				clickEvent: sendSearchCardAnalytics,
				productURL: clickUrl,
				imageUrl: imageURL,
				...otherProps,
			}}
		/>
	);
};

export default SearchProductCard;
