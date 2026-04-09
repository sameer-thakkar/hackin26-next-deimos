// eslint-disable-next-line no-restricted-imports
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css as pixieCss } from '@headout/pixie/css';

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

export const wrapperStyles = pixieCss({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	transform: 'scaleX(0.5)',
	opacity: 'opacity.0',
	transformOrigin: 'left center',
	'& div.discount-tag': {
		borderTopLeftRadius: 'radius.0 !important',
		borderBottomRightRadius: 'radius.4 !important',
		borderBottomLeftRadius: 'radius.0 !important',
		borderTopRightRadius: 'radius.4 !important',
		paddingLeft: '0 !important',
		display: 'flex',
		alignItems: 'center',
		height: '[20px]',
		marginLeft: '-space.1',
		textStyle: 'ui.label.small.heavy !important',
		whiteSpace: 'nowrap',
	},
});

export const revealedStyles = pixieCss({
	animation: 'discountTagReveal 0.5s token(easings.cubic.standard) forwards',
});
