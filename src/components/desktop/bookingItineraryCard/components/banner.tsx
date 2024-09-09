import { MutableRefObject, ReactElement } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { QA_MARKERS } from 'Constants/qaMarkers';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { useBookingCardCheckoutContext } from '../hooks/useBookingCardCheckoutContext';

import { DiscountStrip } from './discountStrip';

const BannerContainer = styled.div`
	position: relative;
	${getRemValuesForStyling({
		'margin-bottom': 20,
	})}
`;

const BaseBanner = styled.div`
	width: 100%;
	border-top-left-radius: 12px;
	border-top-right-radius: 12px;
`;

const BannerImage = styled(BaseBanner)<{ $imageUrl: string }>`
	background-repeat: no-repeat;
	background-position: center;
	background-size: cover;
	background-image: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)),
		url(${({ $imageUrl }) => $imageUrl});
`;

const BannerBackground = styled(BaseBanner)`
	background-color: ${colors.BRAND_COLORS.SLATE_BLACK};
`;

const TextBlock = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)}
	${getRemValuesForStyling({
		'padding-left': 16,
		'padding-right': 16,
		'padding-bottom': 20,
		'padding-top': 20,
	})};
	color: #fff;
	line-height: 24px;
`;

export const Banner = ({
	itineraryCardContainerRef,
	hideDiscountSection = false,
	id,
}: {
	itineraryCardContainerRef: MutableRefObject<HTMLDivElement | null>;
	hideDiscountSection?: boolean;
	id: string;
}) => {
	const { getBookingCardInfo, priceSavedAsString } =
		useBookingCardCheckoutContext({ id });
	const { name, imageUrl } = getBookingCardInfo();

	const Banner = ({ children }: { children: ReactElement }) =>
		imageUrl ? (
			<BannerImage $imageUrl={imageUrl}>{children}</BannerImage>
		) : (
			<BannerBackground>{children}</BannerBackground>
		);

	return (
		<BannerContainer>
			<Banner>
				<TextBlock
					data-qa-marker={
						QA_MARKERS.CHECKOUT_PAGE.ITINERARY_CARD.PRODUCT_NAME
					}
				>
					{name}
				</TextBlock>
			</Banner>
			{priceSavedAsString && !hideDiscountSection && (
				<DiscountStrip
					priceSavedAsString={priceSavedAsString}
					itineraryCardContainerRef={itineraryCardContainerRef}
				/>
			)}
		</BannerContainer>
	);
};
