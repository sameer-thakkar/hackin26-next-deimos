import React, { MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PriceBlock from 'Components/common/priceBlock';

import { StarSvg } from 'Assets/svg/feedPage';

import { trackEvent } from 'Utils/analytics';
import { truncateNumber } from 'Utils/gen';
import { getProductCardClickUrlV2 } from 'Utils/productUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PRODUCT_CARD_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import {
	CardContainer,
	Content,
	PriceContainer,
	Ratings,
	Reviews,
	Title,
} from './styles';
import { TMiniProductCardProps } from './types';

const MiniProductCard: React.FC<TMiniProductCardProps> = ({
	medias,
	listingPrice,
	displayName,
	urlSlug,
	clickEvent,
	id,
	primaryCollection,
	primaryCategory,
	primarySubCategory,
	primaryCity,
	index,
	ratings,
}) => {
	const { url: imageUrl, metadata } = medias[0] ?? {};
	const { altText } = metadata ?? {};
	const showRatings = ratings.count > 0;
	const productUrl = getProductCardClickUrlV2({ urlSlug });
	const router = useRouter();

	const sendAnalyticsEvent = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: displayName,
			[ANALYTICS_PROPERTIES.CATEGORY_ID]: primaryCategory?.id,
			[ANALYTICS_PROPERTIES.CATEGORY_NAME]: primaryCategory?.displayName,
			[ANALYTICS_PROPERTIES.CITY]: primaryCity?.code,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: primaryCollection?.id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]:
				primaryCollection?.displayName,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_ID]: primarySubCategory?.id,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_NAME]:
				primarySubCategory?.displayName,
			[ANALYTICS_PROPERTIES.POSITION]: index,
			[ANALYTICS_PROPERTIES.SECTION]: 'product-card-feed',
			[ANALYTICS_PROPERTIES.RANKING]: index! + 1,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: PRODUCT_CARD_TYPE.STANDARD,
		});
	};
	const onCardClick = (e: MouseEvent) => {
		e.stopPropagation();
		e.preventDefault();

		clickEvent?.();
		sendAnalyticsEvent();
		router.push(productUrl);
	};

	return (
		<CardContainer onClick={onCardClick}>
			<Image
				src={imageUrl}
				alt={altText || displayName}
				width={164}
				height={120}
				density={2.5}
			/>
			<Content>
				<div className='ratings-title-container'>
					<Ratings>
						<div className='product-rating'>
							<Conditional if={showRatings}>
								<StarSvg className='star-svg' />
							</Conditional>
							<LSpan className={'rating-count'}>
								{showRatings
									? ratings.value.toFixed(1)
									: strings.CMN_NEW}
							</LSpan>
						</div>

						<Conditional if={ratings.count > 0}>
							<Reviews
								className={'review-count'}
								aria-hidden='true'
							>
								({truncateNumber(ratings.count)})
							</Reviews>

							<span className='sr-only'>
								Rated {ratings.value} out of 5.0 from{' '}
								{ratings.count} {strings.RATINGS.plural}.
							</span>
						</Conditional>
					</Ratings>
					<Link
						prefetch={false}
						href={productUrl}
						passHref
						legacyBehavior
					>
						<Title>{displayName}</Title>
					</Link>
				</div>

				<PriceContainer>
					<PriceBlock
						listingPrice={listingPrice}
						newDiscountTag={true}
						showSavings={true}
						showBestDiscount
					/>
				</PriceContainer>
			</Content>
		</CardContainer>
	);
};

export default MiniProductCard;
