import type { MutableRefObject } from 'react';
import { useEffect } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { DiscountCoupon } from 'Assets/svg/checkout/DiscountCoupon';
import { DiscountTail } from 'Assets/svg/checkout/DiscountTail';

import { useDelay } from 'Hooks/useDelay';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const DiscountContainer = styled.div<{
	$showElement: boolean;
}>`
	display: flex;
	position: absolute;
	bottom: -12px;
	right: -200px;
	height: 1.5rem;
	transition: right 300ms cubic-bezier(0, 0, 0.3, 1);
	z-index: 102;

	${({ $showElement }) => $showElement && 'right: 0'}
`;

const DiscountDescription = styled.div`
	background-color: ${colors.OKAY_GREEN};
	display: flex;
	align-items: center;
	gap: 0.25rem;
	${getRemValuesForStyling({
		padding: 4,
		'padding-right': 8,
	})}
`;

const DiscountText = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
	color: ${colors.WHITE};
	text-align: right;
`;

export const DiscountStrip = ({
	priceSavedAsString,
	itineraryCardContainerRef,
}: {
	priceSavedAsString: string;
	itineraryCardContainerRef: MutableRefObject<HTMLDivElement | null>;
}) => {
	const intl = useIntlAdapter();
	const showAnimation = useDelay(400);

	useEffect(() => {
		if (itineraryCardContainerRef?.current) {
			itineraryCardContainerRef.current.style.overflow = 'hidden';
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps -- Not required
	}, []);

	return (
		<DiscountContainer
			$showElement={showAnimation}
			onTransitionEnd={() => {
				if (itineraryCardContainerRef?.current) {
					itineraryCardContainerRef.current.style.overflow =
						'initial';
				}
			}}
		>
			<DiscountTail />
			<DiscountDescription>
				<DiscountCoupon />
				<DiscountText>
					{intl.formatMessage(
						'WISHLIST_BTN_SAVED',
						priceSavedAsString ?? '',
					)}
				</DiscountText>
			</DiscountDescription>
		</DiscountContainer>
	);
};
