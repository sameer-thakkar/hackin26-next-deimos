import { useRef } from 'react';
import Marquee from 'react-light-marquee';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import FeedSectionHeader from 'Components/common/feedSectionHeader';
import Image from 'Components/common/image';

import useOnScreen from 'Hooks/useOnScreen';

import { PARTNERS_IMAGES } from 'Constants/constants';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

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

const PartnersSection = ({ onScrollIntoView, isMobile }: any) => {
	const imageWidth = !isMobile ? 160 : 100;
	const imageHeight = !isMobile ? 100 : 60;
	const containerRef = useRef(null);

	const isOnScreen = useOnScreen({
		ref: containerRef,
		options: { threshold: 1 },
	});

	return (
		<SectionContainer ref={containerRef}>
			<StyledSectionHeaderContainer>
				<FeedSectionHeader
					title={strings.PARTNERS_SECTION_HEADING}
					headingType={'h2'}
					onScrollIntoView={onScrollIntoView}
				/>
			</StyledSectionHeaderContainer>
			<Marquee
				id='partners1'
				direction='left'
				play={isOnScreen}
				pauseOnHover
			>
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
			</Marquee>
			<SpaceBlock space={2.4} />
			<Marquee
				id='partners2'
				direction='right'
				play={isOnScreen}
				pauseOnHover
				initialSlideIndex={PARTNERS_IMAGES.LIST.length / 2}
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
			</Marquee>
		</SectionContainer>
	);
};

export default PartnersSection;
