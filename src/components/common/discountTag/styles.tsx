// eslint-disable-next-line no-restricted-imports
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const DiscountTextContainer = styled.div<{
	$showAngledTag?: boolean;
}>`
	background: #078842;
	border-top-right-radius: 0.25rem;
	border-bottom-right-radius: 0.25rem;

	height: 1rem;
	margin: 0;
	padding-right: 0.3125rem;
	overflow: hidden;
	transform: translateX(-0.0625rem);

	p.discount-text {
		transform: translateY(0.5px);
		margin: 0;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
		color: ${colors.WHITE};
		line-height: inherit;
		text-transform: lowercase;
	}
`;

const pointRightStyles = css`
	${DiscountTextContainer} {
		padding-left: 0.3125rem;
		padding-right: 0;

		border-top-left-radius: 0.25rem;
		border-bottom-left-radius: 0.25rem;
		border-top-right-radius: 0;
		border-bottom-right-radius: 0;
		transform: none;
	}
	svg {
		transform: rotate(180deg);
	}
`;

export const StyledDiscountBadgeContainer = styled.div<{
	$shouldPointLeft: boolean;
}>`
	display: flex;
	flex-direction: row;
	justify-content: flex-start;
	height: max-content;
	align-items: center;
	align-self: center;
	white-space: nowrap;
	${({ $shouldPointLeft }) => !$shouldPointLeft && pointRightStyles};
`;
