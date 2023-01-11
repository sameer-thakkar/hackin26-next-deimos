import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Utils */
import PlatformUtils from 'Utils/platformUtils';

/* Components */
import Image from 'Components/common/image';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import LateralCarousel from 'Components/common/lateralCarousel';

/* Constants */
import { strings } from 'Constants/strings';
import TYPE_LABELS from 'Static/typography/labels';
import {
	PARTNERS_IMAGE_FOLDER_LINK,
	PARTNERS_IMAGE_PATHS,
} from 'Constants/constants';

const SectionContainer = styled.div`
	max-width: 120em;
	min-width: 100em;
	margin: 7.2rem auto 0 auto;
	width: 100%;

	.partners-image-carousel {
		margin-top: 3.2rem;

		.arrow-button-list {
			transform: none;
			width: 100%;
		}

		.partner-image-container {
			width: 16.8rem;
			height: 10rem;
			margin: 0 1.2rem;

			&:first-child {
				margin-left: 0;
			}
		}

		.prev-button-wrapper,
		.next-button-wrapper {
			top: 5rem;
		}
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
	}
`;

const MobileCarousel = styled.div`
	display: flex;
	margin-top: 2.4rem;
	overflow-x: auto;
	overflow-y: hidden;
	padding: 0 1.2rem;
	-webkit-overflow-scrolling: touch;
	-ms-overflow-style: none; /* Internet Explorer 10+ */
	scrollbar-width: none; /* Firefox */

	&::-webkit-scrollbar {
		display: none; /* Safari and chrome */
	}

	.partner-image-container {
		flex-shrink: 0;
		width: 10rem;
		height: 5.952rem;
		margin: 0 1.2rem;

		img {
			background: none;
		}
	}
`;

const elementsToShow = 6;
const settings = {
	className: 'partners-image-carousel',
	elementsToShow,
	elementsToSlide: elementsToShow - 1,
	isSubCategoryCarousel: true,
	hasEffectOnHover: true,
	isCollectionCarousel: false,
	isCardsArrowsRequired: true,
};
const partners = PARTNERS_IMAGE_PATHS.map(
	imgPath => `${PARTNERS_IMAGE_FOLDER_LINK}/${imgPath}`,
);

const PartnersSection = ({ onScrollIntoView }) => {
	const isDesktop = PlatformUtils.isDesktop();
	const imageWidth = isDesktop ? 168 : 100;
	const imageHeight = isDesktop ? 100 : 59.52;

	const getPartnerImages = () =>
		partners.map((_, index) => (
			<div className='partner-image-container' key={index}>
				<Image
					alt="partner's-logo"
					src={partners[index]}
					height={imageHeight}
					width={imageWidth}
				/>
			</div>
		));

	return (
		<SectionContainer>
			<FeedSectionHeader
				title={strings.PARTNERS_SECTION_HEADING}
				headingType={'h2'}
				onScrollIntoView={onScrollIntoView}
			/>
			{isDesktop ? (
				<LateralCarousel {...settings}>
					{getPartnerImages()}
				</LateralCarousel>
			) : (
				<MobileCarousel>{getPartnerImages()}</MobileCarousel>
			)}
		</SectionContainer>
	);
};

export default PartnersSection;
