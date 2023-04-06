import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import Accordion from 'Components/common/slices/accordion';

import { CrossIconSvg } from 'Assets/svg/shareItems';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import { trackEvent } from 'Utils/analytics';
import { getImgixImageUrlFixed, getImgixUrl } from 'Utils/imageUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { MEMBERSHIP } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const FixedPositionerWrapper = styled.div<{ $isPage?: boolean }>`
	${({ $isPage }) =>
		$isPage
			? `display: flex;
			flex-direction: column;
			justify-content: start;
			align-items: center;
			background-color: black;
			overflow-x: hidden;
			`
			: `position: fixed;
			z-index: 100001;
			top: 0;
			left: 0;
			height: 100vh;
			width: 100vw;

			background-color: rgba(34, 34, 34, 0.455);
			backdrop-filter: blur(.4rem);`};
`;

const ContentContainerWrapper = styled.div<{
	$isOpen?: boolean;
	$isPage?: boolean;
}>`
	width: 100vw;

	${({ $isPage, $isOpen }) =>
		!$isPage &&
		`position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		height: calc(100vh - 12rem);
		width: 588px;

		@media (max-width: 768px) {
			top: 0;
			bottom: 0;
			transform: translateX(-50%);
			height: ${$isOpen ? '100vh' : 'calc(100vh - 9.2rem)'};
			width: 100vw;
		}
	`};
`;

const ContentContainer = styled.div<{ $isOpen?: boolean; $isPage?: boolean }>`
	position: relative;
	border-radius: ${({ $isOpen, $isPage }) =>
		$isOpen || $isPage ? 0 : 1.2}rem;
	height: ${({ $isPage }) => ($isPage ? 'auto' : 'calc(100vh - 12rem)')};
	background-color: #111111;

	display: flex;
	align-items: center;
	flex-direction: column;

	padding: 2.4rem;
	color: ${colors.GREY_DS.G8};
	overflow-y: scroll;
	overflow-x: hidden;

	&::-webkit-scrollbar {
		display: none;
	}

	.content--size {
		width: 39rem;
		z-index: 1;
	}

	@media (max-width: 768px) {
		border-radius: 0;
		height: ${({ $isOpen, $isPage }) =>
			$isPage ? '' : $isOpen ? '100vh' : 'calc(100vh - 9.2rem)'};
		width: ${({ $isPage }) => !$isPage && '100vw'};
		overflow-x: hidden;

		.content--size {
			width: 32.7rem;
		}
	}
`;

const Gradient = styled.div`
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	z-index: 0;
	display: flex;
	flex-direction: column;
	align-items: stretch;
`;

const CloseButton = styled.div`
	position: absolute;
	top: 2rem;
	right: 2rem;
	width: 2.8rem;
	height: 2.8rem;
	z-index: 1;
	padding: 0.6rem;
	background-color: rgba(34, 34, 34, 0.8);
	border-radius: 0.4rem;
	cursor: pointer;

	svg {
		fill: white;
		width: 100%;
		height: 100%;
	}
`;

const Header = styled.div`
	display: flex;
	align-items: center;
	flex-direction: column;

	margin: 2.4rem 0 7.2rem;

	h4 {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
		color: ${colors.GREY_DS.G8};
		text-align: center;
		max-width: 29.3rem;
	}

	@media (max-width: 768px) {
		h4 {
			max-width: 23.3rem;
		}
	}
`;

const LogoContainer = styled.div`
	width: 12.8rem;
	margin-bottom: 2rem;

	@media (max-width: 768px) {
		width: 11.2rem;
	}
`;

const Feature = styled.div`
	display: flex;
	margin-bottom: 2.4rem;

	.feature_image {
		height: 4.8rem;
		width: 4.8rem;
		margin-right: 2.4rem;
	}

	.feature_text {
		flex: 1;

		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
			color: ${colors.GREY_DS.G8};
			margin-bottom: 0.8rem;
		}

		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
			color: ${colors.GREY_DS.G5};
		}
	}

	@media (max-width: 768px) {
		.feature_image {
			margin-right: 1.6rem;
		}
	}
`;

const TrustGenBox = styled.div`
	margin-top: 1.6rem;
	background-color: black;
	border-radius: 1.2rem;
	border: 1px solid rgba(19, 189, 104, 0.4);
	box-shadow: 0px 0.8rem 15px rgba(21, 214, 118, 0.3);
	min-width: 39rem;

	display: flex;
	flex-direction: column;
	align-content: center;

	@media (max-width: 768px) {
		min-width: 32.7rem;
	}
`;

const TrustGenBoxTextContainer = styled.div`
	padding: 2.4rem 2.4rem 20px;
	width: 39rem;

	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)}
		color: ${colors.GREY_DS.G8};
		margin-bottom: 1.2rem;
	}

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)}
		color: #13BD68;
		text-shadow: 0px 0.8rem 15px rgba(21, 214, 117, 0.364);
	}

	@media (max-width: 768px) {
		width: 32.7rem;
	}
`;

const TrustGenBoxImageContainer = styled.div`
	height: 6.4rem;
	width: 39rem;
	overflow: hidden;
	position: relative;

	@media (max-width: 768px) {
		width: 32.7rem;
	}
`;

const TrustGenBoxImageList = styled.div`
	display: flex;
	gap: 0.8rem;
	position: absolute;
	width: ${32 * 11 + 8 * 10}px;
	left: 50%;
	transform: translateX(-50%);

	img {
		height: 3.2rem;
		width: 3.2rem;
		border-radius: 50%;
	}
`;

const ImageCarousel = styled.div`
	margin-top: 6.4rem;
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-evenly;
	gap: 0.8rem;

	img {
		border-radius: 4px;

		&:nth-child(1),
		&:nth-child(5) {
			min-height: 12rem;
			min-width: 9rem;
		}

		&:nth-child(2),
		&:nth-child(4) {
			min-height: 12.6rem;
			min-width: 11rem;
		}

		&:nth-child(3) {
			min-height: 18.667rem;
			min-width: 14rem;
		}
	}

	@media (max-width: 768px) {
		gap: 0.4rem;

		img {
			&:nth-child(1),
			&:nth-child(5) {
				min-height: 10.667rem;
				min-width: 8rem;
			}

			&:nth-child(2),
			&:nth-child(4) {
				min-height: 13.333rem;
				min-width: 10rem;
			}

			&:nth-child(3) {
				min-height: 16rem;
				min-width: 12rem;
			}
		}
	}
`;

const FAQContainer = styled.div<{
	$isPage?: boolean;
	$giveBottomMargin?: boolean;
}>`
	margin-top: 7.2rem;
	margin-bottom: ${({ $giveBottomMargin }) =>
		$giveBottomMargin ? 10.4 : 5}rem;

	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
		color: ${colors.GREY_DS.G8};
		margin-bottom: 1.2rem;
	}

	details {
		border-top: none;
		border-bottom: 1px solid ${colors.GREY_DS.G2};

		.heading {
			padding: 1.2rem 0;
			&-text {
				max-width: none;
			}
			div:nth-child(2) {
				display: flex;
				justify-content: start;
				align-items: flex-start;
				height: 100%;
				padding: 2px;

				svg {
					stroke: ${colors.GREY_DS.G8};
				}
			}
		}

		&[open] {
			.heading {
				margin-bottom: 0;
			}
		}

		.faq_question {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
			color: ${colors.GREY_DS.G8};
		}

		.content-body {
			padding: 0 0 2rem;
		}

		.faq_answer {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
			color: ${colors.GREY_DS.G6};
			&::after {
				display: none;
			}
		}
	}

	@media (max-width: 768px) {
		margin-bottom: 10.4rem;
	}
`;

const CTAContainer = styled.div<{ $isPage?: boolean; $isOpen?: boolean }>`
	position: fixed;
	bottom: ${({ $isPage }) => ($isPage ? 0 : 6)}rem;
	left: 50%;
	transform: translateX(-50%);
	z-index: 1;

	border-radius: 1.2rem;
	width: 588px;
	background: #111111;
	display: flex;
	flex-direction: column;
	align-items: center;

	p {
		margin: 1.6rem 0 0.8rem;
		${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE_LARGE)}
		color: ${colors.GREY_DS.G8};

		span {
			${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE_LARGE)}
			text-decoration: line-through;
		}
	}

	button {
		background-color: ${colors.BRAND_COLORS.PURPS};
		border-radius: 0.8rem;
		padding: 1.1rem 2rem 1.3rem;
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)}
		color: ${colors.GREY_DS.G8};
		border: none;
		margin-bottom: 1.6rem;
		width: 39rem;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)}
			text-decoration: line-through;
		}
	}

	@media (max-width: 768px) {
		bottom: 0;
		border-radius: ${({ $isOpen }) => ($isOpen ? 0 : 1.2)}rem;
		border-bottom-right-radius: 0;
		border-bottom-left-radius: 0;
		width: 100vw;

		button {
			width: 32.7rem;
		}
	}
`;

type Props = {
	isPage?: boolean;
	closePopup?: () => void;
	isMobile?: boolean;
};

const MembershipPopup = ({ isPage, closePopup, isMobile }: Props) => {
	const [isOpen, toggleExpansion] = useState(false);
	const ref = useRef<HTMLDivElement>(null);
	const ctaRef = useRef<HTMLDivElement>(null);
	const [giveBottomMargin, setGiveBottomMargin] = useState(true);

	const GRADIENT = isMobile
		? MEMBERSHIP.GRADIENTS.BENEFITS.MOBILE
		: MEMBERSHIP.GRADIENTS.BENEFITS.DESKTOP;

	useEffect(() => {
		trackEvent({ eventName: ANALYTICS_EVENTS.MEMBERSHIP.BENEFITS.VIEWED });
		const html = document.querySelector<HTMLElement>('html');
		const contentMain =
			document.querySelector<HTMLElement>('.content-main');
		if (!isPage) document.body.style.overflow = 'hidden';
		else {
			// @ts-expect-error TS(2531): Object is possibly 'null'.
			html.style.background = '#111111';
			document.body.style.background = '#111111';
			// @ts-expect-error TS(2531): Object is possibly 'null'.
			if (contentMain.style.padding !== '0') setGiveBottomMargin(false);
		}
		return () => {
			// @ts-expect-error TS(2531): Object is possibly 'null'.
			html.style.background = 'white';
			document.body.style.background = 'white';
		};
	}, []);

	const close = () => {
		trackEvent({ eventName: ANALYTICS_EVENTS.MEMBERSHIP.BENEFITS.CLOSED });
		if (!isPage) {
			document.body.style.overflow = 'auto';
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			closePopup();
		}
	};

	// @ts-expect-error TS(2322): Type 'RefObject<HTMLDivElement>' is not assignable... Remove this comment to see the full error message
	useCaptureClickOutside(ref, close, [ctaRef]);

	const expand = () => {
		if (!isOpen) toggleExpansion(true);
	};

	const onCTAClick = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.MEMBERSHIP.BENEFITS.CLICKED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Become A Pro',
		});
		window.location.pathname = `/book/${MEMBERSHIP.PRODUCT_TGID}`;
	};

	const getTrustBoxImages = () => {
		const images = [];
		for (let index = 1; index <= 11; index++) {
			const url = `${MEMBERSHIP.TRUST_BOX_IMAGES_PREFIX}${index}.png`;
			images.push(
				getImgixImageUrlFixed({
					url,
					height: 32,
					width: 32,
					compression: 'auto',
				}),
			);
		}
		return images;
	};

	const getGalleryImages = () => {
		const images = [];
		for (let index = 1; index <= 5; index++) {
			const { height, width } = MEMBERSHIP.GALLERY_IMAGES[index - 1];
			const url = getImgixUrl({
				url: `${MEMBERSHIP.GALLERY_IMAGES_PREFIX}${index}.png`,
				height,
				width,
			});
			images.push({ url, height, width });
		}
		return images;
	};

	return (
		<FixedPositionerWrapper onTouchMove={expand} $isPage={isPage}>
			<ContentContainerWrapper
				$isOpen={isOpen}
				$isPage={isPage}
				ref={isPage ? null : ref}
			>
				<ContentContainer $isOpen={isOpen || isMobile} $isPage={isPage}>
					<Gradient>
						<Image
							src={GRADIENT.url}
							height={GRADIENT.height}
							width={GRADIENT.width}
						/>
					</Gradient>

					<Conditional if={closePopup && !isPage}>
						<CloseButton onClick={close}>
							<CrossIconSvg />
						</CloseButton>
					</Conditional>
					<Header className='content--size'>
						<LogoContainer>
							<Image
								src={`${MEMBERSHIP.LOGOS.VERTICAL.URL}?h=${MEMBERSHIP.LOGOS.VERTICAL.HEIGHT}&w=${MEMBERSHIP.LOGOS.VERTICAL.WIDTH}`}
								height={MEMBERSHIP.LOGOS.VERTICAL.HEIGHT}
								width={MEMBERSHIP.LOGOS.VERTICAL.WIDTH}
							/>
						</LogoContainer>
						<h4>
							Get the ultimate reward experience with 12 months of
							Headout Pro
						</h4>
					</Header>
					{MEMBERSHIP.FEATURES.map(({ title, description, icon }) => (
						<Feature className='content--size'>
							<div className='feature_image'>
								<Image
									src={`${icon}?h=96&w=96`}
									width={96}
									height={96}
								/>
							</div>
							<div className='feature_text'>
								<h3>{title}</h3>
								<p className='block'>{description}</p>
							</div>
						</Feature>
					))}
					<TrustGenBox>
						<TrustGenBoxTextContainer>
							<h3>
								Discover the benefits of joining 5K+ members who
								saved an average of
							</h3>
							<h2>AED 250</h2>
						</TrustGenBoxTextContainer>
						<TrustGenBoxImageContainer>
							<TrustGenBoxImageList>
								{getTrustBoxImages().map(url => (
									<Image src={url} height={32} width={32} />
								))}
							</TrustGenBoxImageList>
						</TrustGenBoxImageContainer>
					</TrustGenBox>
					<ImageCarousel>
						{getGalleryImages().map(({ url, height, width }) => (
							<img src={url} height={height} width={width} />
						))}
					</ImageCarousel>
					<FAQContainer
						className='content--size'
						$isPage={isPage}
						$giveBottomMargin={giveBottomMargin}
					>
						<h3>FAQs</h3>
						{MEMBERSHIP.FAQS.map(({ question, answer }) => (
							<Accordion
								heading={
									<p className='faq_question block'>
										{question}
									</p>
								}
								content={
									<p className='faq_answer block'>{answer}</p>
								}
							/>
						))}
					</FAQContainer>
				</ContentContainer>
			</ContentContainerWrapper>
			<CTAContainer $isPage={isPage} $isOpen={isOpen} ref={ctaRef}>
				<p className='block'>
					SPECIAL PRICE OF <span>AED 99</span> AED 29
				</p>
				<button onClick={onCTAClick}>Become a Pro</button>
			</CTAContainer>
		</FixedPositionerWrapper>
	);
};

export default MembershipPopup;
