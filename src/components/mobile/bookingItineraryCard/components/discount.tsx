import AnimateHeight from 'react-animate-height';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import { PriceDetail } from 'Components/desktop/bookingItineraryCard/components/PriceDetail';
import { useDiscountContext } from 'Components/desktop/bookingItineraryCard/hooks/useDiscountContext';

import { useDelay } from 'Hooks/useDelay';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';

const DiscountLayout = styled.div<{ $hideBorder?: boolean }>`
	background: linear-gradient(
		90deg,
		rgba(242, 253, 235, 0) 0%,
		rgba(242, 253, 235, 0.6) 5.82%,
		rgba(242, 253, 235, 0) 100%
	);

	border-top: 1px dashed ${colors.GREY_DS.G6};
	border-bottom: 1px solid ${colors.GREY_DS.G6};

	${props => props.$hideBorder && `border: 0`};
`;

export const PaddedDiscountLayout = styled.div<{
	$hidePadding?: boolean;
	$isBreakupCard?: boolean;
}>`
	${getRemValuesForStyling({ padding: 12 })}
	display: flex;
	flex-direction: column;
	gap: 0.5rem;

	${({ $hidePadding }) =>
		$hidePadding && `${getRemValuesForStyling({ padding: 0 })}`};

	${({ $isBreakupCard }) =>
		$isBreakupCard &&
		`
		padding: 12px 0;
	`}
`;

export const Discount = ({
	isMobile,
	hasDefaultHeight = false,
	id,
	showCartDiscount = false,
	showInventoryDiscount = true,
	showTourIdBasedBreakup = false,
	discountAvailableClassName = '',
	isCrossSell = false,
	isBreakupCard = false,
	customDiscountAsString,
}: {
	isMobile: boolean;
	hasDefaultHeight?: boolean;
	showCartDiscount?: boolean;
	showInventoryDiscount?: boolean;
	showTourIdBasedBreakup?: boolean;
	id: string;
	discountAvailableClassName?: string;
	isCrossSell?: boolean;
	isBreakupCard?: boolean;
	customDiscountAsString?: string;
}) => {
	const intl = useIntlAdapter();
	const {
		inventoryDiscount,
		discountLabel,
		inventoryDiscountAsString,
		walletCreditsUsed,
		walletCreditsAsString,
		promoCodeDiscount,
		promoCodeLabel,
		discountAsString,
		cartDiscount,
	} = useDiscountContext({ id, showTourIdBasedBreakup });

	const animate = useDelay(50);
	const isDiscountAvailable =
		(showInventoryDiscount && inventoryDiscount > 0) ||
		(showCartDiscount && cartDiscount > 0) ||
		Boolean(walletCreditsUsed > 0) ||
		Boolean(promoCodeDiscount);

	return (
		<DiscountLayout
			$hideBorder={!isDiscountAvailable}
			className={isDiscountAvailable ? discountAvailableClassName : ''}
		>
			<AnimateHeight
				height={hasDefaultHeight || animate ? 'auto' : 0}
				duration={300}
				easing='cubic-bezier(0, 0, 0.3, 1)'
			>
				<PaddedDiscountLayout
					$hidePadding={!isDiscountAvailable || isCrossSell}
					$isBreakupCard={isBreakupCard}
				>
					<Conditional
						if={showInventoryDiscount && inventoryDiscount > 0}
					>
						<PriceDetail
							selection={discountLabel}
							price={`- ${inventoryDiscountAsString}`}
							customTextColor={colors.GREEN_3}
							isMobile={isMobile}
						/>
					</Conditional>
					<Conditional if={showCartDiscount && cartDiscount > 0}>
						<PriceDetail
							selection={intl.t(
								'RECOMMENDATIONS_PAGE.OFFER_DISCOUNT',
							)}
							price={`- ${customDiscountAsString}`}
							customTextColor={colors.GREEN_3}
							isMobile={isMobile}
						/>
					</Conditional>
					<Conditional if={walletCreditsUsed > 0}>
						<PriceDetail
							selection={intl.t('DISCOUNT.CREDITS')}
							price={`- ${walletCreditsAsString}`}
							customTextColor={colors.GREEN_3}
							isMobile={isMobile}
						/>
					</Conditional>
					<Conditional if={promoCodeDiscount}>
						<PriceDetail
							selection={promoCodeLabel}
							price={`- ${discountAsString}`}
							customTextColor={colors.GREEN_3}
							isMobile={isMobile}
						/>
					</Conditional>
				</PaddedDiscountLayout>
			</AnimateHeight>
		</DiscountLayout>
	);
};
