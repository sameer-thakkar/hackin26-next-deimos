/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { DiscountCoupon } from 'Assets/svg/checkout/DiscountCoupon';

import { useDelay } from 'Hooks/useDelay';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const shimmer = keyframes`
	from{
		opacity: 1;
		transform: translateX(0) skew(-35.105deg);
	}
	to{
		opacity: 1;
		transform: translateX(100vw) skew(-35.105deg);
	}
`;

const SavedAsBlock = styled.div`
	background-color: ${colors.OKAY_GREEN};
	padding: 1.75rem 0 0.5rem;
	margin-top: -20px;
	border-radius: 12px;
	display: flex;
	justify-content: center;
	gap: 4px;
	position: relative;
	overflow: hidden;
	z-index: 1;

	&::before {
		opacity: 0;
		content: '';
		position: absolute;
		top: 12px;
		left: -12px;
		width: 1.5625rem;
		height: 2.5rem;
		background: linear-gradient(
			90deg,
			transparent,
			rgba(255, 255, 255, 0.3),
			transparent
		);
		animation: ${shimmer} 1s linear;
	}
`;

const SavedAsLabel = styled.article`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	color: ${colors.WHITE};
	margin-top: -1px;
`;

const DiscountContainer = styled.div<{ $renderEl: boolean }>`
	background-color: ${colors.OKAY_GREEN};
	border-top: 1px solid #15d676;
	padding: 0.5rem 0 0.4375rem;
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 4px;
	opacity: ${({ $renderEl }) => ($renderEl ? '1' : '0')};
	transition: opacity 250ms ease-in-out;
`;

const DiscountLabel = styled.article`
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	margin-top: -2px;
`;

export const DiscountBlockWithShimmer = ({
	priceSavedAsString,
}: {
	priceSavedAsString: string | null;
}) => {
	return (
		<SavedAsBlock>
			<DiscountCoupon />
			<SavedAsLabel>
				{strings.formatString(
					strings.MWEB_CHECKOUT_PAGE.AMOUNT_SAVED,
					priceSavedAsString ?? 0,
				)}
			</SavedAsLabel>
		</SavedAsBlock>
	);
};

export const DiscountBlockWithTransition = ({
	priceSavedAsString,
}: {
	priceSavedAsString: string | null;
}) => {
	const animate = useDelay(50);

	return (
		<DiscountContainer $renderEl={animate}>
			<DiscountCoupon />
			<DiscountLabel>
				{strings.formatString(
					strings.MWEB_CHECKOUT_PAGE.AMOUNT_SAVED,
					priceSavedAsString ?? 0,
				)}
			</DiscountLabel>
		</DiscountContainer>
	);
};
