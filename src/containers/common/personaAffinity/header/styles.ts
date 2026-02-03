/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { pill } from 'Containers/common/personaAffinity/entryBox/styles';

import { GradientWrapper } from 'Components/common/legacy/reviewSection/style';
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
	padding: 2rem 0 1.625rem 0;

	${TopAttractionSectionWrapper} {
		margin-top: 0;

		.top-attracions-section-container {
			padding: 2rem 0 0;
		}
	}

	@media (max-width: 768px) {
		padding: 0 0 1.25rem 0;

		${MobileTopAttractionSectionWrapper} {
			margin-top: 2rem;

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
	max-width: 75rem;
	width: 100%;

	${CarouselContainer} {
		margin-bottom: 2rem;

		&::before {
			left: -0.875rem;
			border-top-left-radius: 8px;
			border-bottom-left-radius: 8px;
		}
		&::after {
			right: -0.25rem;
			border-top-right-radius: 8px;
			border-bottom-right-radius: 8px;
		}

		.arrow-button-list {
			transform: translateX(-0.5rem);
			width: calc(100% + 0.5rem);
		}

		.arrow-button-wrapper {
			top: 1.25rem;

			button {
				height: 1.5rem;
				width: 1.5rem;

				svg {
					height: 0.625rem;
					width: 0.625rem;
				}
			}
		}

		.prev-button-wrapper {
			left: -0.625rem;
		}

		.next-button-wrapper {
			right: -0.625rem;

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
	height: 1.25rem;
	width: 1.25rem;
	margin: 0.125rem ${({ $isCategory }) => ($isCategory ? 1.2 : 0.8)}rem
		0.125rem 0.125rem;

	background-color: ${({ $isActive }) =>
		$isActive ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G2};
	mask: ${({ $svgUrl }) => `url("${$svgUrl}") no-repeat center / contain`};

	@media (max-width: 768px) {
		height: 1rem;
		width: 1rem;
		margin: 0.125rem 0.5rem 0.125rem 0.125rem;
	}
`;

export const CarouselItem = styled.a<{ $isActive?: boolean }>`
	padding: 0.625rem 0.75rem;
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
	color: ${colors.GREY_DS.G3};
	border-radius: 8px;
	border: 1px solid
		${({ $isActive }) =>
			$isActive ? colors.GREY_DS.G2 : colors.GREY_DS.G6};
	margin: 0 0.5rem;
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
		margin-right: 0.375rem;
		fill: ${colors.GREY_DS.G3};

		height: 1.125rem;
		width: 1.125rem;
	}

	&:hover {
		border: 1px solid ${colors.GREY_DS.G2};
	}
`;

export const MobileCarousel = styled.div`
	display: flex;
	flex-direction: row;
	overflow: auto;
	margin-bottom: 1.75rem;
	padding: 0 0.75rem;

	${CarouselItem} {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)}
		height: 34px;
		padding: 0.5rem;
		margin-right: 0.5rem;
		margin-left: 0 !important;

		${EntityIcon} {
			margin-right: 0.25rem;
			height: 1rem;
			width: 1rem;
		}
	}

	&::-webkit-scrollbar {
		display: none;
	}
`;

export const PersonaInfoInnerContainer = styled.div`
	max-width: 38.75rem;
	width: 100%;
	display: flex;
	flex-direction: column;
	grid-area: info;

	&.persona-image-container {
		grid-area: image;
		justify-self: flex-end;

		--persona-image-height: 15rem;
		--persona-image-width: 24rem;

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
			--persona-image-height: 10.75rem;
			--persona-image-width: 17.2341rem;
		}
	}
`;

export const PersonaInfoContainer = styled.div`
	width: 100%;
	display: grid;
	grid-template-areas: 'info image';
	gap: 1.5rem;
	align-items: center;

	@media (max-width: 768px) {
		padding: 0 1rem;
		display: block;
	}
`;

export const CountryInfoContainer = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
	color: ${colors.GREY_DS.G2};
	display: flex;
	flex-direction: row;
	align-items: center;
	margin-bottom: 0.75rem;

	img {
		margin-right: 0.5rem;
		border-radius: 0.125rem;
		box-shadow: 0px 1px 2px 0px rgba(16, 24, 40, 0.06),
			0px 1px 3px 0px rgba(16, 24, 40, 0.1);
	}

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)}
		margin-bottom: 0.375rem;

		img {
			margin-right: 0.375rem;
		}
	}
`;

export const Heading = styled.h1`
	${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_REGULAR)}
	margin-bottom: 0.5rem;
	color: ${colors.GREY_DS.G2};

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
		margin-bottom: 0.375rem;
	}
`;

export const SubHeading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
	color: ${colors.GREY_DS.G3};

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
	}
`;
