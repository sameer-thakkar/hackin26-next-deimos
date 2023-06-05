import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import FeedSectionHeader from 'Components/common/feedSectionHeader';
import Image from 'Components/common/image';

import { PARTNERS_IMAGES } from 'Constants/constants';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import SliderWrapper from './slickWrapper/slider';
import { SpaceBlock } from './spaceBlock';

const SectionContainer = styled.div`
	width: 100%;
	margin: 7.2rem auto 0 auto;
	.partner-image-container {
		width: 16.8rem;
		height: 10rem;
		margin-right: 3.2rem;

		&:first-child {
			margin-left: 0;
		}
	}

	.feed-section-header-title {
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
	}
	@media (max-width: 768px) {
		min-width: auto;
		margin: 4.8rem 0 0;

		.core-section-header-container {
			padding: 0 2.4em 0 2.4em;

			.feed-section-header-title {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			}
		}
		.partner-image-container {
			flex-shrink: 0;
			width: 10rem !important;
			height: 6rem !important;
			margin-right: 1.2rem;
		}
	}
`;
const StyledSectionHeaderContainer = styled.div`
	max-width: 120rem;
	margin: 0 auto 3.2rem;
`;

const TOTAL_PARTNERS = PARTNERS_IMAGES.COUNT;

const sliderSettings = {
	className: 'slider variable-width',
	dots: false,
	arrows: false,
	infinite: true,
	centerMode: false,
	slidesToShow: 1,
	slidesToScroll: TOTAL_PARTNERS,
	variableWidth: true,
	autoplay: true,
	speed: TOTAL_PARTNERS * 3500,
	autoplaySpeed: 100,
	pauseOnHover: false,
	cssEase: 'linear',
};

const PartnersSection = ({ onScrollIntoView, isMobile }: any) => {
	const imageWidth = !isMobile ? 160 : 100;
	const imageHeight = !isMobile ? 100 : 60;

	return (
		<SectionContainer>
			<StyledSectionHeaderContainer>
				<FeedSectionHeader
					title={strings.PARTNERS_SECTION_HEADING}
					headingType={'h2'}
					onScrollIntoView={onScrollIntoView}
				/>
			</StyledSectionHeaderContainer>
			<SliderWrapper {...sliderSettings}>
				{Array.from(new Array(PARTNERS_IMAGES.COUNT), (_, index) => (
					<div
						style={{ width: imageWidth }}
						className='partner-image-container'
						key={index}
					>
						<Image
							alt="partner's-logo"
							src={`${PARTNERS_IMAGES.FOLDER_LINK}/partner-${
								index + 1
							}.png`}
							width={imageWidth}
							height={imageHeight}
						/>
					</div>
				))}
			</SliderWrapper>
			<SpaceBlock space={2.4} />
			<SliderWrapper
				{...{
					...sliderSettings,
					rtl: true,
					initialSlide: Math.floor(TOTAL_PARTNERS / 2) + 10,
				}}
			>
				{Array.from(new Array(PARTNERS_IMAGES.COUNT), (_, index) => (
					<div
						style={{ width: imageWidth }}
						className='partner-image-container'
						key={index + '-reverse'}
					>
						<Image
							alt="partner's-logo"
							src={`${PARTNERS_IMAGES.FOLDER_LINK}/partner-${
								index + 1
							}.png`}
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
