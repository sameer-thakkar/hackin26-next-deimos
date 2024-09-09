import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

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
		!$isOnPostPurchasePage && '75rem'};
	min-width: ${({ $isOnPostPurchasePage }) =>
		!$isOnPostPurchasePage && '62.5rem'};
	margin: 0 auto;
	width: 100%;
	padding: 2.5rem 3rem 3rem;
	border-radius: 12px;
	margin-bottom: ${({ $isOnCityPage, $isOnPostPurchasePage }) =>
		($isOnCityPage || $isOnPostPurchasePage) && '4.5rem'};
	margin-bottom: ${({
		$isOnCollectionPage,
		$isNotInBetweenCarouselSections,
	}) => $isOnCollectionPage && !$isNotInBetweenCarouselSections && '3.75rem'};
	margin-top: ${({ $isNotInBetweenCarouselSections }) =>
		$isNotInBetweenCarouselSections && '4rem'};
	overflow: hidden;
	position: relative;
	cursor: pointer;

	@media (max-width: 768px) {
		max-width: auto;
		min-width: auto;
		width: calc(100% - 3rem);
		margin: 1.5rem;
		margin-bottom: ${({ $isOnCityPage, $isOnPostPurchasePage }) =>
			($isOnCityPage || $isOnPostPurchasePage) && '3rem'};
		margin-bottom: ${({
			$isOnCollectionPage,
			$isNotInBetweenCarouselSections,
		}) =>
			$isOnCollectionPage &&
			!$isNotInBetweenCarouselSections &&
			'4.5rem'};
		padding: 2.5rem 1.25rem 2rem;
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
		height: 13.5625rem;
	}
`;

const ContentContainer = styled.div`
	flex-direction: column;
	justify-content: start;
	align-items: flex-start;
	max-width: min(35.25rem, calc(100% - 6rem));
	position: relative;

	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
		color: ${colors.GREY_DS.G8};
		margin-bottom: 0.75rem;
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
		color: ${colors.GREY_DS.G8};
		margin-bottom: 2rem;
	}

	button {
		background-color: ${colors.BRAND_COLORS.PURPS};
		border-radius: 0.5rem;
		padding: 0.6875rem 1.25rem 0.8125rem;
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
			margin-bottom: 2.5rem;
		}

		button {
			padding: 0.6875rem 1rem 0.8125rem;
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
						<Image src={GRADIENT.url} layout='fill' alt='' />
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
							alt=''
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
