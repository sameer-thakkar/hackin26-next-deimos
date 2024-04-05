import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const entryBoxImageStyles = css`
	border-radius: 1.2rem;
	--height: 16rem;
	--width: 25.8rem;
	--padding: 1.2rem;
	margin: 0.8rem 0;
	--image-br: 0.8rem;
	box-shadow: 0 2px 8px 0 #0000000d;
	border: 1px solid ${colors.GREY_DS.G7};
	height: 100%;
	width: 100%;
	justify-content: stretch;

	svg {
		top: calc(var(--height) - 1.9 * var(--padding));
	}

	img {
		margin-bottom: 0.4rem;
	}

	@media (max-width: 768px) {
		--height: 8.6rem;
		--width: 14rem;
		--padding: 0.8rem;
		--image-br: 0.6rem;
		border-radius: 0.8rem;

		svg {
			top: calc(var(--height) - 3.2 * var(--padding));
		}
	}
`;

export const PersonaTitle = styled.div`
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
	text-align: center;
	margin: auto 0;
	white-space: pre-wrap;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
	}
`;

const headerImageStyles = css`
	--height: 22.5rem;
	--width: 36rem;
	--padding: 1.2rem;
	--image-br: 0.8rem;

	grid-area: image;
	justify-self: flex-end;
	margin: 0;

	transform: rotate(-4.5deg);
	border-radius: 1.6rem;
	box-shadow: 0 2px 8px 0 #0000000d;

	svg {
		bottom: calc(var(--padding) - 0.2rem);
	}

	img {
		border-radius: 1.2rem;
	}

	@media (max-width: 768px) {
		position: relative;
		margin-bottom: 1.6rem;
		--height: auto;
		--width: 100vw;
		--padding: 0;
		--image-br: 0;
		transform: rotate(0);
		border-radius: 0;
		box-shadow: none;

		svg {
			bottom: 0;
		}
	}
`;

export const PersonaImageContainer = styled.div<{ $isHeader?: boolean }>`
	background-color: white;
	overflow: hidden;
	padding: var(--padding);
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	${({ $isHeader }) => ($isHeader ? headerImageStyles : entryBoxImageStyles)}

	position: relative;

	svg {
		position: absolute;
		width: calc(100% - 2 * var(--padding));
		height: 3.5rem;
	}

	img {
		min-height: var(--height);
		min-width: var(--width);
		max-height: var(--height);
		max-width: var(--width);
		border-radius: var(--image-br, 0);
		transition: all 0.3s;
		transition-timing-function: cubic-bezier(0.7, 0, 0.3, 1);
	}
`;
