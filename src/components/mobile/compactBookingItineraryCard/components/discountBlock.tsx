/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import { DiscountCoupon } from 'Assets/svg/checkout/DiscountCoupon';
import { DiscountCouponDark } from 'Assets/svg/checkout/DiscountCouponDark';

import { useDelay } from 'Hooks/useDelay';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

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

const SavedAsBlock = styled.div<{ $isLight?: boolean; $isRetryPage: boolean }>`
	background-color: ${({ $isLight }) =>
		!$isLight ? colors.OKAY_GREEN : colors.BACKGROUND_GREEN};
	padding: 1.75rem 0 0.5rem;
	margin-top: -20px;
	border-radius: 12px;
	display: flex;
	justify-content: center;
	gap: 4px;
	position: relative;
	overflow: hidden;
	z-index: 1;

	${({ $isRetryPage }) =>
		$isRetryPage &&
		`box-shadow: 0px 1px 6px 1px rgba(17, 17, 17, 0.04), 0px 1px 4px 0px rgba(17, 17, 17, 0.02);
	     border: 1px solid rgba(240, 240, 240, 1);`}

	${({ $isLight }) =>
		$isLight &&
		`border: 1px solid #DBFDDB; background: linear-gradient(90deg, #F2FDEB 0%, #DEF9EC 100%);`}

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

const SavedAsLabel = styled.article<{ $isLight?: boolean }>`
	${({ $isLight }) =>
		getFontDetailsByLabel(
			$isLight
				? TYPE_LABELS.UI_LABEL_SMALL
				: TYPE_LABELS.UI_LABEL_SMALL_HEAVY,
		)};
	color: ${({ $isLight }) => ($isLight ? colors.GREEN_3 : colors.WHITE)};
	margin-top: -1px;

	.price-saved {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}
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
	contentOverride,
	isLight = false,
	isRetryPage,
}: {
	priceSavedAsString: string | null;
	contentOverride?: string;
	isLight?: boolean;
	isRetryPage?: boolean;
}) => {
	const intl = useIntlAdapter();
	return (
		<SavedAsBlock $isLight={isLight} $isRetryPage={!!isRetryPage}>
			{isLight ? <DiscountCouponDark /> : <DiscountCoupon />}
			<SavedAsLabel $isLight={isLight}>
				<Conditional if={contentOverride}>
					<span className='price-saved'>
						{intl.formatMessage(
							'CROSS_SELL_DISCOUNT.PREFIX',
							priceSavedAsString ?? 0,
						)}
						{', '}
					</span>
				</Conditional>
				{contentOverride
					? intl.formatString(
							contentOverride,
							priceSavedAsString ?? 0,
					  )
					: intl.formatMessage(
							'MWEB_CHECKOUT_PAGE.AMOUNT_SAVED',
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
	const intl = useIntlAdapter();
	const animate = useDelay(50);

	return (
		<DiscountContainer $renderEl={animate}>
			<DiscountCoupon />
			<DiscountLabel>
				{intl.formatMessage(
					'MWEB_CHECKOUT_PAGE.AMOUNT_SAVED',
					priceSavedAsString ?? 0,
				)}
			</DiscountLabel>
		</DiscountContainer>
	);
};
