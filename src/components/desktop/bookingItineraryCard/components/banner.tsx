import { MutableRefObject, ReactElement } from 'react';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { removeAfterCharacter } from 'Utils/stringUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { HOHO_BOOKING_FLOW_TRUNCATED_TOUR_NAME_TGIDS } from 'Constants/constants';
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
	iternaryCardContainerRef,
	hideDiscountSection = false,
}: {
	iternaryCardContainerRef: MutableRefObject<HTMLDivElement | null>;
	hideDiscountSection?: boolean;
}) => {
	const { getBookingCardInfo, priceSavedAsString, id, lang } =
		useBookingCardCheckoutContext();
	const { name, imageUrl } = getBookingCardInfo();

	const isEN = lang === 'en';

	const shouldTruncateProductName =
		isEN &&
		HOHO_BOOKING_FLOW_TRUNCATED_TOUR_NAME_TGIDS.includes(Number(id));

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
					{shouldTruncateProductName
						? removeAfterCharacter(name, ':')
						: name}
				</TextBlock>
			</Banner>
			{priceSavedAsString && !hideDiscountSection && (
				<DiscountStrip
					priceSavedAsString={priceSavedAsString}
					iternaryCardContainerRef={iternaryCardContainerRef}
				/>
			)}
		</BannerContainer>
	);
};
