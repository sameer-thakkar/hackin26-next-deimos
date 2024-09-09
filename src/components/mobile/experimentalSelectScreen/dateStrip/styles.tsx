/* eslint-disable-next-line no-restricted-imports */
import styled, { css, keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const DateStripWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1rem;
	margin-top: 1rem;
`;

export const DateStripContainer = styled.div`
	display: flex;
	gap: 0.5rem;
	align-items: center;
	width: 100%;
	overflow-x: scroll;
	&::-webkit-scrollbar {
		display: none;
	}
	-ms-overflow-style: none;
	scrollbar-width: none;
`;

export const Heading = styled.h4`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
	color: ${colors.GREY[44]};
	padding-left: 1rem;
`;

const scaleDown = keyframes`
  0% {
    transform: scale(1);
  }
  100% {
    transform: scale(0.95);
  }
`;

const scaleUp = keyframes`
  0% {
    transform: scale(0.95);
  }
  100% {
    transform: scale(1);
  }
`;

const animationStyles = css`
	&:active {
		animation: ${scaleDown} 100ms cubic-bezier(0.7, 0, 0.3, 1) forwards,
			${scaleUp} 200ms cubic-bezier(0.7, 0, 0.3, 1) 100ms forwards;
	}
`;

export const DateItem = styled.span<{
	$isActive?: boolean;
	$isAvailable?: boolean;
	$isLastChild?: boolean;
	$addLeftMargin?: boolean;
}>`
	padding: 0.5rem 1rem;
	border-radius: 6.25rem;
	display: flex;
	flex-shrink: 0;
	align-items: center;
	gap: 0.25rem;
	svg {
		margin-bottom: 1px;
	}
	${animationStyles}
	${({ $isLastChild }) => $isLastChild && 'margin-right: 1rem;'}
	${({ $isActive, $isAvailable }) =>
		$isActive
			? `background: ${colors.PURPS_LEVEL[10]};
			   color: ${colors.PURPS_DARK};
               border: 0.0625rem solid ${colors.PURPS_DARK};
			   ${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}`
			: `
               border: 0.0625rem solid ${colors.GREY.E2};
			   color: ${$isAvailable ? colors.GREY[44] : colors.GREY_DS.G4};
			   background: ${$isAvailable ? colors.WHITE : colors.GREY.G8};
			   ${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}`};
	${({ $addLeftMargin }) => $addLeftMargin && 'margin-left: 1rem;'}
`;
