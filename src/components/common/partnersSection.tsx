import { useEffect, useRef } from 'react';
import type Slider from 'react-slick';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import FeedSectionHeader from 'Components/common/feedSectionHeader';
import Image from 'Components/common/image';

import useOnScreen from 'Hooks/useOnScreen';

import { PARTNERS_IMAGES } from 'Constants/constants';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import SliderWrapper from './slickWrapper/slider';
import { SpaceBlock } from './spaceBlock';

const SectionContainer = styled.div`
	width: 100%;
	margin: 4.5rem auto 0 auto;
	.partner-image-container {
		width: 10.5rem;
		height: 6.25rem;
		margin-right: 2rem;

		img {
			width: 80%;
			margin: auto;
		}

		&:first-child {
			margin-left: 0;
		}

		&:focus {
			outline: none;
		}
	}

	.feed-section-header-title {
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
	}
	@media (max-width: 768px) {
		min-width: auto;
		margin: 3rem 0 0;

		.core-section-header-container {
			padding: 0 1.5rem 0 1.5rem;

			.feed-section-header-title {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			}
		}
		.partner-image-container {
			flex-shrink: 0;
			width: 6.25rem !important;
			height: 3.75rem !important;
			margin-right: 0.75rem;
		}
	}
`;
const StyledSectionHeaderContainer = styled.div`
	max-width: 75rem;
	margin: 0 auto 2rem;
`;

const TOTAL_PARTNERS = PARTNERS_IMAGES.LIST.length;

const sliderSettings = {
	className: 'slider variable-width',
	dots: false,
	arrows: false,
	infinite: true,
	centerMode: false,
	slidesToShow: 1,
	slidesToScroll: TOTAL_PARTNERS,
	variableWidth: true,
	autoplay: false,
	speed: TOTAL_PARTNERS * 3500,
	autoplaySpeed: 100,
	pauseOnHover: false,
	cssEase: 'linear',
};

const PartnersSection = ({ onScrollIntoView, isMobile }: any) => {
	const imageWidth = !isMobile ? 160 : 100;
	const imageHeight = !isMobile ? 100 : 60;
	const containerRef = useRef(null);
	const firstSliderRef = useRef<Slider>(null);
	const secondSliderRef = useRef<Slider>(null);

	const isOnScreen = useOnScreen({
		ref: containerRef,
		options: { threshold: 1 },
	});

	useEffect(() => {
		if (!firstSliderRef?.current || !secondSliderRef?.current) return;

		if (isOnScreen) {
			firstSliderRef.current?.slickPlay();
			secondSliderRef.current?.slickPlay();
		} else {
			firstSliderRef.current?.slickPause();
			secondSliderRef.current?.slickPause();
		}
	}, [isOnScreen]);

	return (
		<SectionContainer ref={containerRef}>
			<StyledSectionHeaderContainer>
				<FeedSectionHeader
					title={strings.PARTNERS_SECTION_HEADING}
					headingType={'h2'}
					onScrollIntoView={onScrollIntoView}
				/>
			</StyledSectionHeaderContainer>
			<SliderWrapper {...sliderSettings} sliderRef={firstSliderRef}>
				{PARTNERS_IMAGES.LIST.map((image, index) => (
					<div
						style={{ width: imageWidth }}
						className='partner-image-container'
						key={index}
					>
						<Image
							alt={image.alt}
							src={`${PARTNERS_IMAGES.FOLDER_LINK}/${image.id}.png`}
							width={imageWidth}
							height={imageHeight}
						/>
					</div>
				))}
			</SliderWrapper>
			<SpaceBlock space={2.4} />
			<SliderWrapper
				sliderRef={secondSliderRef}
				{...{
					...sliderSettings,
					rtl: true,
					initialSlide: Math.floor(TOTAL_PARTNERS / 2) + 10,
				}}
			>
				{PARTNERS_IMAGES.LIST.map((image, index) => (
					<div
						style={{ width: imageWidth }}
						className='partner-image-container'
						key={index + '-reverse'}
					>
						<Image
							alt={image.alt}
							src={`${PARTNERS_IMAGES.FOLDER_LINK}/${image.id}.png`}
							width={imageWidth}
							height={imageHeight}
						/>
					</div>
				))}
			</SliderWrapper>
		</SectionContainer>
	);
};

export default PartnersSection;
