import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getImgixUrl } from 'Utils/imageUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { MEMBERSHIP } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import MembershipPopup from './membershipPopup';

const Container = styled.div<{
	$isOnCityPage?: boolean;
	$isOnCollectionPage?: boolean;
	$isNotInBetweenCarouselSections?: boolean;
	$isOnPostPurchasePage?: boolean;
}>`
	background-color: #111111;
	max-width: ${({ $isOnPostPurchasePage }) =>
		!$isOnPostPurchasePage && '120rem'};
	min-width: ${({ $isOnPostPurchasePage }) =>
		!$isOnPostPurchasePage && '100rem'};
	margin: 0 auto;
	width: 100%;
	padding: 4rem 4.8rem 4.8rem;
	border-radius: 12px;
	margin-bottom: ${({ $isOnCityPage, $isOnPostPurchasePage }) =>
		($isOnCityPage || $isOnPostPurchasePage) && '7.2rem'};
	margin-bottom: ${({
		$isOnCollectionPage,
		$isNotInBetweenCarouselSections,
	}) => $isOnCollectionPage && !$isNotInBetweenCarouselSections && '6rem'};
	margin-top: ${({ $isNotInBetweenCarouselSections }) =>
		$isNotInBetweenCarouselSections && '6.4rem'};
	overflow: hidden;
	position: relative;
	cursor: pointer;

	@media (max-width: 768px) {
		max-width: auto;
		min-width: auto;
		width: calc(100% - 4.8rem);
		margin: 2.4rem;
		margin-bottom: ${({ $isOnCityPage, $isOnPostPurchasePage }) =>
			($isOnCityPage || $isOnPostPurchasePage) && '4.8rem'};
		margin-bottom: ${({
			$isOnCollectionPage,
			$isNotInBetweenCarouselSections,
		}) =>
			$isOnCollectionPage &&
			!$isNotInBetweenCarouselSections &&
			'7.2rem'};
		padding: 4rem 2rem 3.2rem;
	}
`;

const Gradient = styled.div`
	position: absolute;
	bottom: 0;
	right: 0;
	height: 100%;
	width: auto;
	z-index: 0;
	display: flex;
	justify-content: end;
	align-items: flex-end;

	img {
		height: 100%;
		width: auto;
	}

	@media (max-width: 768px) {
		left: 0;
		top: 0;
		width: 100%;
		height: 21.7rem;
	}
`;

const ContentContainer = styled.div`
	flex-direction: column;
	justify-content: start;
	align-items: flex-start;
	max-width: min(56.4rem, calc(100% - 9.6rem));
	position: relative;

	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
		color: ${colors.GREY_DS.G8};
		margin-bottom: 1.2rem;
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
		color: ${colors.GREY_DS.G8};
		margin-bottom: 3.2rem;
	}

	button {
		background-color: ${colors.BRAND_COLORS.PURPS};
		border-radius: 0.8rem;
		padding: 1.1rem 2rem 1.3rem;
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)}
		color: ${colors.GREY_DS.G8};

		span {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)}
			text-decoration: line-through;
		}
	}

	@media (max-width: 768px) {
		max-width: 100%;
		width: 100%;

		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
		}

		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
			margin-bottom: 4rem;
		}

		button {
			padding: 1.1rem 1.6rem 1.3rem;
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)}

			span {
				${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)}
			}
		}
	}
`;

const LogoContainer = styled.div`
	margin-bottom: 24px;
	width: 178.96px;

	@media (max-width: 768px) {
		width: 134.22px;
	}
`;

type Props = {
	isOnCityPage?: boolean;
	isOnCollectionPage?: boolean;
	isOnPostPurchasePage?: boolean;
	isNotInBetweenCarouselSections?: boolean;
	isMobile?: boolean;
};

const MembershipBanner = ({
	isOnCityPage,
	isOnCollectionPage,
	isOnPostPurchasePage,
	isNotInBetweenCarouselSections,
	isMobile,
}: Props) => {
	const [isPopupVisible, togglePopupVisibility] = useState(false);
	const [hasViewingAlreadyBeenTracked, setViewingTracked] = useState(false);
	const bannerRef = useRef(null);
	const isOnScreen = useOnScreen({
		ref: bannerRef,
		options: { threshold: 0.25 },
	});

	const GRADIENT = isMobile
		? MEMBERSHIP.GRADIENTS.BANNER.MOBILE
		: MEMBERSHIP.GRADIENTS.BANNER.DESKTOP;

	useEffect(() => {
		document.body.style.overflow = 'auto';
	}, []);

	useEffect(() => {
		if (!hasViewingAlreadyBeenTracked && isOnScreen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.MEMBERSHIP.BANNER.VIEWED,
				[ANALYTICS_PROPERTIES.BANNER_TYPE]: 'Normal ProductBanner',
			});
			setViewingTracked(true);
		}
	}, [hasViewingAlreadyBeenTracked, isOnScreen]);

	const closePopup = () => {
		togglePopupVisibility(false);
	};

	const onClick = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.MEMBERSHIP.BANNER.CLICKED,
			[ANALYTICS_PROPERTIES.BANNER_TYPE]: 'Normal ProductBanner',
		});
		togglePopupVisibility(true);
	};

	return (
		<>
			<Container
				$isOnCityPage={isOnCityPage}
				$isOnCollectionPage={isOnCollectionPage}
				$isOnPostPurchasePage={isOnPostPurchasePage}
				$isNotInBetweenCarouselSections={isNotInBetweenCarouselSections}
				ref={bannerRef}
				onClick={onClick}
			>
				<Gradient>
					<RenderOneOf
						positionalConditions={[isMobile, !isMobile]}
						noDefault
					>
						<Image src={GRADIENT.url} layout='fill' />
						<img
							src={getImgixUrl({
								url: GRADIENT.url,
								width: GRADIENT.width,
								height: GRADIENT.height,
							})}
							width={GRADIENT.width}
							height={GRADIENT.height}
						/>
					</RenderOneOf>
				</Gradient>
				<ContentContainer>
					<LogoContainer>
						<Image
							src={`${MEMBERSHIP.LOGOS.HORIZONTAL.URL}?h=${MEMBERSHIP.LOGOS.HORIZONTAL.HEIGHT}&w=${MEMBERSHIP.LOGOS.HORIZONTAL.WIDTH}`}
							height={MEMBERSHIP.LOGOS.HORIZONTAL.HEIGHT}
							width={MEMBERSHIP.LOGOS.HORIZONTAL.WIDTH}
						/>
					</LogoContainer>
					<h3>
						Become a Headout Pro member and get exclusive discounts,
						flexible cancellation and more
					</h3>
					<p className='block'>
						Save an extra 10% on all experiences worldwide, cancel
						for free until 24h earlier, get special deals on
						birthday & more.
					</p>
					<button>
						Only for <span>AED 99</span> AED 29
					</button>
				</ContentContainer>
			</Container>

			<Conditional if={isPopupVisible}>
				<MembershipPopup closePopup={closePopup} isMobile={isMobile} />
			</Conditional>
		</>
	);
};

export default MembershipBanner;
