/* eslint-disable-next-line no-restricted-imports */
import styled, { css, keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledContainer = styled.div`
	display: flex;
	flex-direction: column;
	margin-top: 1rem;
	max-width: 1200px;
	padding: 0;
	width: 100%;
	height: initial;

	@media (min-width: 768px) {
		margin: 1rem auto;
		display: grid;
		grid-template-columns: 385px 1fr;
		gap: 24px;
		height: 400px;
	}
`;

export const StyledLocationTabs = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
	a:last-child {
		margin-bottom: 0;
	}
`;

export const StyledInfoText = styled.p`
	display: flex;
	gap: 4px;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	color: ${colors.GREY_DS.G2};
	svg {
		flex-shrink: 0;
	}
`;

export const StyledAddress = styled.a<{ $isDesktop?: boolean }>`
	display: flex;
	flex-direction: row;
	gap: 0.5rem;
	background: ${colors.GREY.FLOATING};
	padding: 16px;
	border-radius: 8px;
	display: flex;
	align-items: center;
	gap: 8px;
	margin-bottom: 16px;
	${({ $isDesktop }) =>
		$isDesktop &&
		css`
			&:hover {
				${StyledInfoText} {
					text-decoration: underline;
				}
			}
		`}
`;

export const StyledInfoIconBadge = styled.div<{ badgeColor?: string }>`
	width: 2.5rem;
	height: 2.5rem;
	padding: 0.5rem;
	border-radius: 0.375rem;
	background-color: ${({ badgeColor }) => badgeColor || colors.GREY_DS.G7};
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;

	svg {
		height: 1.25rem;
		width: 1.25rem;
	}
`;
export const StyledInfoContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
	flex-grow: 1;
`;
export const StyledInfoHeading = styled.h5`
	${getFontDetailsByLabel(TYPE_LABELS.MISC_BOOSTER)};
	color: ${colors.GREY_DS.G4};
	text-transform: uppercase;
`;

const bounceAnimation = keyframes`
		0%,
		20%,
		50%,
		80%,
		100% {
			top: 0;
		}
		40% {
			top: -20px;
		}
		60% {
			top: -10px;
		}
`;
export const StyledMapContainer = styled.div`
	position: relative;
	width: 100%;
	height: 100%;
	border-radius: 8px;
	background: ${colors.GREY.FLOATING};
	overflow: hidden;
	z-index: 0;
	.marker-icon:focus,
	.marker-icon:focus-visible,
	.marker-icon:focus-within {
		outline: none;
		animation: ${bounceAnimation} 1.25s infinite;
		animation-timing-function: cubic-bezier(0.7, -0.3, 0.3, 1.3);
	}
	.leaflet-tooltip {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
		color: ${colors.BLACK};
	}
	.leaflet-control-attribution {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	}
`;

export const StyledInfoItem = styled.a<{ $isDesktop?: boolean }>`
	display: flex;
	flex-direction: row;
	gap: 0.5rem;
	align-items: center;
	margin-bottom: 16px;
	${({ $isDesktop }) =>
		$isDesktop &&
		css`
			&:hover {
				${StyledInfoText} {
					color: ${colors.PURPS};
					text-decoration: underline;
				}
			}
		`}
`;

export const StyledResetButton = styled.button`
	position: absolute;
	display: flex;
	justify-content: center;
	align-items: center;
	height: 2rem;
	width: 2rem;
	background-color: white;
	border: none;
	z-index: 400;
	border-radius: 4px;
	top: 0.75rem;
	right: 0.75rem;
	box-shadow: 0px 4px 8px 0px #0000001f, 0px -1px 2px 0px #00000014;
	cursor: pointer;
`;
