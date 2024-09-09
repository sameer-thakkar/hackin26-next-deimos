/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { SlidesWrapper } from 'Components/common/customSwiper/styles';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const Container = styled.div`
	padding: 1.5rem 0 1rem;

	@media (max-width: 768px) {
		padding: 2.625rem 0 1rem;
	}
`;

export const InnerContainer = styled.div`
	margin: 0 auto;
	max-width: 75rem;
	min-width: 62.5rem;
	width: 100%;
	display: flex;
	flex-direction: column;
	gap: 1.5rem;

	@media (max-width: 768px) {
		max-width: none;
		min-width: 100%;
		gap: 0.5rem;
	}

	@media only screen and (min-width: 768px), print {
		${SlidesWrapper} {
			margin-left: -0.75rem;
		}
	}
`;

export const HeadingContainer = styled.div`
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	width: 100%;
`;

export const Heading = styled.h2`
	color: ${colors.GREY['44']};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};

	@media (max-width: 768px) {
		padding: 0 1.5rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

export const PersonaTitle = styled.div`
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
	text-align: center;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}
`;

export const SwiperItemContainer = styled.div`
	display: flex;
	flex-direction: column;
`;

export const Gallery = styled.div<{ $singleRow?: boolean }>`
	display: grid;
	grid-template-rows: repeat(
		${({ $singleRow }) => ($singleRow ? 1 : 2)},
		1fr
	);
	grid-auto-flow: column;
	column-gap: 0.75rem;
	overflow-x: auto;
	width: 100%;
	padding: 0 1rem;
	white-space: nowrap;

	&::-webkit-scrollbar {
		display: none;
		height: 0;
	}
`;

export const pill = css`
	border-radius: 0.5rem;
`;

export const PersonaImage = styled.div`
	${pill};
	overflow: hidden;

	--height: 11.25rem;
	height: var(--height);
	width: 100%;

	img {
		height: var(--height);
		width: 100%;
		transition: all 0.3s;
		transition-timing-function: cubic-bezier(0.7, 0, 0.3, 1);
	}

	@media (max-width: 768px) {
		--height: 6.25rem;
	}
`;

export const GalleryItem = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	gap: 0.75rem;
	height: 100%;
	cursor: pointer;
	width: 9.75rem;

	@media (min-width: 768px) {
		margin: 0 0.75rem;
		width: 17.625rem;

		&:hover {
			${PersonaImage} {
				img {
					transform: scale(1.05);
				}
			}
		}
	}
`;
