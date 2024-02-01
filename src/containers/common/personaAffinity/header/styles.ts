import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { pill } from 'Containers/common/personaAffinity/entryBox/styles';

import { GradientWrapper } from 'Components/common/reviewSection/style';
import { disableActions } from 'Components/common/youtubeVideo/style';
import { CarouselContainer } from 'Components/desktop/dynamicWidthContentCarousel';
import { TopAttractionSectionWrapper } from 'Components/desktop/topAttractionSection';
import {
	SectionContainer,
	TopAttractionSectionWrapper as MobileTopAttractionSectionWrapper,
} from 'Components/mobile/topAttractionSection';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const GradientOuterContainer = styled(GradientWrapper)`
	padding: 3.2rem 0 2.6rem 0;

	${TopAttractionSectionWrapper} {
		margin-top: 0;

		.top-attracions-section-container {
			padding: 3.2rem 0 0;
		}
	}

	@media (max-width: 768px) {
		padding: 0 0 2rem 0;

		${MobileTopAttractionSectionWrapper} {
			margin-top: 3.2rem;

			${SectionContainer} {
				padding: 0;

				.top-attractions-carousel-wrapper {
					margin-bottom: 0;
				}
			}
		}
	}
`;

export const Container = styled.div`
	margin: auto auto 0;
	max-width: 120rem;
	width: 100%;

	${CarouselContainer} {
		margin-bottom: 3.2rem;

		&::before {
			left: -1.4rem;
			border-top-left-radius: 8px;
			border-bottom-left-radius: 8px;
		}
		&::after {
			right: -0.4rem;
			border-top-right-radius: 8px;
			border-bottom-right-radius: 8px;
		}

		.arrow-button-list {
			transform: translateX(-0.8rem);
			width: calc(100% + 0.8rem);
		}

		.arrow-button-wrapper {
			top: 2rem;

			button {
				height: 2.4rem;
				width: 2.4rem;

				svg {
					height: 1rem;
					width: 1rem;
				}
			}
		}

		.prev-button-wrapper {
			left: -1rem;
		}

		.next-button-wrapper {
			right: -1rem;

			button {
				right: 0;
			}
		}
	}

	@media (max-width: 768px) {
		width: 100vw;
		overflow: hidden;
		margin: 0;
	}
`;

export const EntityIcon = styled.div<{
	$isActive?: boolean;
	$isCategory?: boolean;
	$svgUrl?: string;
}>`
	flex-shrink: 1;
	height: 2rem;
	width: 2rem;
	margin: 0.2rem ${({ $isCategory }) => ($isCategory ? 1.2 : 0.8)}rem 0.2rem
		0.2rem;

	background-color: ${({ $isActive }) =>
		$isActive ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G2};
	mask: ${({ $svgUrl }) => `url("${$svgUrl}") no-repeat center / contain`};

	@media (max-width: 768px) {
		height: 1.6rem;
		width: 1.6rem;
		margin: 0.2rem 0.8rem 0.2rem 0.2rem;
	}
`;

export const CarouselItem = styled.a<{ $isActive?: boolean }>`
	padding: 1rem 1.2rem;
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
	color: ${colors.GREY_DS.G3};
	border-radius: 8px;
	border: 1px solid
		${({ $isActive }) =>
			$isActive ? colors.GREY_DS.G2 : colors.GREY_DS.G6};
	margin: 0 0.8rem;
	height: 40px;
	width: max-content;
	white-space: nowrap;
	transition: all 0.3s;
	display: flex;
	align-items: center;
	cursor: ${({ $isActive }) => ($isActive ? 'not-allowed' : 'pointer')};
	${({ $isActive }) => $isActive && disableActions}

	${EntityIcon} {
		margin: 0;
		margin-right: 0.6rem;
		fill: ${colors.GREY_DS.G3};

		height: 1.8rem;
		width: 1.8rem;
	}

	&:hover {
		border: 1px solid ${colors.GREY_DS.G2};
	}
`;

export const MobileCarousel = styled.div`
	display: flex;
	flex-direction: row;
	overflow: auto;
	margin-bottom: 2.8rem;
	padding: 0 2rem;

	${CarouselItem} {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)}
		height: 34px;
		padding: 0.8rem;
		margin: 0 0.4rem;

		${EntityIcon} {
			margin-right: 0.4rem;
			height: 1.6rem;
			width: 1.6rem;
		}
	}

	&::-webkit-scrollbar {
		display: none;
	}
`;

export const PersonaInfoInnerContainer = styled.div`
	max-width: 62rem;
	width: 100%;
	display: flex;
	flex-direction: column;
	grid-area: info;

	&.persona-image-container {
		grid-area: image;
		justify-self: flex-end;

		--persona-image-height: 24rem;
		--persona-image-width: 38.4rem;

		width: var(--persona-image-width);
		height: var(--persona-image-height);

		img {
			width: var(--persona-image-width);
			height: var(--persona-image-height);
			${pill}
		}
	}

	@media (max-width: 768px) {
		max-width: 100%;

		&.persona-image-container {
			justify-self: flex-start;
			--persona-image-height: 17.2rem;
			--persona-image-width: 27.5745rem;
		}
	}
`;

export const PersonaInfoContainer = styled.div`
	width: 100%;
	display: grid;
	grid-template-areas: 'info image';
	gap: 2.4rem;
	align-items: center;

	@media (max-width: 768px) {
		padding: 0 2.4rem;
		display: block;
	}
`;

export const CountryInfoContainer = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
	color: ${colors.GREY_DS.G2};
	display: flex;
	flex-direction: row;
	align-items: center;
	margin-bottom: 1.2rem;

	img {
		margin-right: 0.8rem;
		border-radius: 0.2rem;
		box-shadow: 0px 1px 2px 0px rgba(16, 24, 40, 0.06),
			0px 1px 3px 0px rgba(16, 24, 40, 0.1);
	}

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)}
		margin-bottom: .6rem;

		img {
			margin-right: 0.6rem;
		}
	}
`;

export const Heading = styled.h1`
	${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_REGULAR)}
	margin-bottom: 0.8rem;
	color: ${colors.GREY_DS.G2};

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
		margin-bottom: .6rem;
	}
`;

export const SubHeading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
	color: ${colors.GREY_DS.G3};

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
	}
`;
