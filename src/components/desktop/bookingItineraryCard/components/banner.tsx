import type { MutableRefObject } from 'react';
import { useMemo } from 'react';
import Image from 'next/image';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { QA_MARKERS } from 'Constants/qaMarkers';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import { useBookingCardCheckoutContext } from '../hooks/useBookingCardCheckoutContext';
import type { BannerVariant } from '../types';

import { DiscountStrip } from './discountStrip';

export const BannerContainer = styled.div`
	position: relative;
	width: 100%;
	border-top-left-radius: 12px;
	border-top-right-radius: 12px;
	margin-bottom: 1.25rem;
`;

const GradientOverlay = styled.div`
	position: absolute;
	inset: 0;
	background: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5));
	z-index: 1;
	border-top-left-radius: 12px;
	border-top-right-radius: 12px;
`;

const StyledImage = styled(Image)`
	object-fit: cover;
	position: absolute;
	inset: 0 auto auto 0;
	width: 100%;
	height: 100%;
	z-index: 0;
	border-top-left-radius: 12px;
	border-top-right-radius: 12px;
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
	position: relative;
	z-index: 2;
`;

const TextualBannerHeader = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
	font-weight: ${fonts.FONT_WEIGHT.SEMI_BOLD};
	font-family: ${fonts.HALYARD.TEXT};
	font-size: 1.125rem;
	line-height: 1.33;
	letter-spacing: unset;
	color: ${COLORS.GRAY.G1};
	${getRemValuesForStyling({
		'padding-left': 20,
		'padding-right': 20,
		'padding-bottom': 0,
		'padding-top': 20,
	})};
`;

const FallbackBackground = styled.div`
	width: 100%;
	height: 100%;
	background-color: ${colors.BRAND_COLORS.SLATE_BLACK};
	position: absolute;
	inset: 0 auto auto 0;
	z-index: 0;
`;

interface BannerProps {
	itineraryCardContainerRef: MutableRefObject<HTMLDivElement | null>;
	hideDiscountSection?: boolean;
	id: string;
	variant?: BannerVariant;
}

export const Banner = ({
	itineraryCardContainerRef,
	hideDiscountSection = false,
	id,
	variant = 'image',
}: BannerProps) => {
	const { getBookingCardInfo, priceSavedAsString } =
		useBookingCardCheckoutContext({ id });
	const { name, imageUrl } = getBookingCardInfo();

	const CachedBanner = useMemo(() => {
		return imageUrl ? (
			<StyledImage src={imageUrl} alt={`${name} banner`} layout='fill' />
		) : (
			<FallbackBackground />
		);
	}, [imageUrl, name]);

	const renderBannerContent = () => {
		if (variant === 'textual') {
			return <TextualBannerHeader>{name}</TextualBannerHeader>;
		}

		return (
			<>
				{CachedBanner}
				<GradientOverlay />
				<TextBlock
					data-qa-marker={
						QA_MARKERS.CHECKOUT_PAGE.ITINERARY_CARD.PRODUCT_NAME
					}
				>
					{name}
				</TextBlock>
				{priceSavedAsString && !hideDiscountSection && (
					<DiscountStrip
						priceSavedAsString={priceSavedAsString}
						itineraryCardContainerRef={itineraryCardContainerRef}
					/>
				)}
				;
			</>
		);
	};

	return <BannerContainer>{renderBannerContent()}</BannerContainer>;
};
