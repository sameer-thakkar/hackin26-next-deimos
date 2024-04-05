import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { SlidesWrapper } from 'Components/common/customSwiper/styles';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const Container = styled.div`
	padding: 2.4rem 0 1.6rem;

	@media (max-width: 768px) {
		padding: 4.2rem 0 1.6rem;
	}
`;

export const InnerContainer = styled.div`
	margin: 0 auto;
	max-width: 120em;
	min-width: 100em;
	width: 100%;
	display: flex;
	flex-direction: column;
	gap: 2.4rem;

	@media (max-width: 768px) {
		max-width: none;
		min-width: 100%;
		gap: 0.8rem;
	}

	@media only screen and (min-width: 768px), print {
		${SlidesWrapper} {
			margin-left: -1.2rem;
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
		padding: 0 2.4rem;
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
	column-gap: 1.2rem;
	overflow-x: auto;
	width: 100%;
	padding: 0 2.4rem;
	white-space: nowrap;

	&::-webkit-scrollbar {
		display: none;
		height: 0;
	}
`;

export const pill = css`
	border-radius: 0.8rem;
`;

export const PersonaImage = styled.div`
	${pill};
	overflow: hidden;

	--height: 18rem;
	height: var(--height);
	width: 100%;

	img {
		height: var(--height);
		width: 100%;
		transition: all 0.3s;
		transition-timing-function: cubic-bezier(0.7, 0, 0.3, 1);
	}

	@media (max-width: 768px) {
		--height: 10rem;
	}
`;

export const GalleryItem = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	gap: 1.2rem;
	height: 100%;
	cursor: pointer;
	width: 15.6rem;

	@media (min-width: 768px) {
		margin: 0 1.2rem;
		width: 28.2rem;

		&:hover {
			${PersonaImage} {
				img {
					transform: scale(1.05);
				}
			}
		}
	}
`;
