import AnimateHeight from 'react-animate-height';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import { PriceDetail } from 'Components/desktop/bookingItineraryCard/components/PriceDetail';
import { useDiscountContext } from 'Components/desktop/bookingItineraryCard/hooks/useDiscountContext';

import { useDelay } from 'Hooks/useDelay';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

export const DiscountLayout = styled.div`
	background: linear-gradient(90deg, #f2fdeb 0%, rgba(242, 253, 235, 0) 100%);
	border-top: 1px dashed ${colors.GREY_DS.G6};
	border-bottom: 1px solid ${colors.GREY_DS.G6};
`;

export const PaddedDiscountLayout = styled.div`
	${getRemValuesForStyling({ padding: 12 })}
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
`;

export const Discount = ({
	isMobile,
	hasDefaultHeight = false,
	id,
	showCartDiscount = false,
	showInventoryDiscount = true,
	showTourIdBasedBreakup = false,
}: {
	isMobile: boolean;
	hasDefaultHeight?: boolean;
	showCartDiscount?: boolean;
	showInventoryDiscount?: boolean;
	showTourIdBasedBreakup?: boolean;
	id: string;
}) => {
	const {
		inventoryDiscount,
		discountLabel,
		inventoryDiscountAsString,
		walletCreditsUsed,
		walletCreditsAsString,
		promoCodeDiscount,
		promoCodeLabel,
		discountAsString,
		membershipDiscount,
		membershipDiscountAsString,
		membershipDiscountLabel,
		cartDiscount,
		cartDiscountAsString,
	} = useDiscountContext({ id, showTourIdBasedBreakup });

	const animate = useDelay(50);

	return (
		<DiscountLayout>
			<AnimateHeight
				height={hasDefaultHeight || animate ? 'auto' : 0}
				duration={300}
				easing='cubic-bezier(0, 0, 0.3, 1)'
			>
				<PaddedDiscountLayout>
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
							selection={strings.CART_DISCOUNT}
							price={`- ${cartDiscountAsString}`}
							customTextColor={colors.GREEN_3}
							isMobile={isMobile}
						/>
					</Conditional>
					<Conditional if={walletCreditsUsed > 0}>
						<PriceDetail
							selection={strings.PMPCMN_WALLET_USED}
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
					<Conditional if={membershipDiscount > 0}>
						<PriceDetail
							selection={membershipDiscountLabel}
							price={`- ${membershipDiscountAsString}`}
							customTextColor={colors.GREEN_3}
							isMobile={isMobile}
						/>
					</Conditional>
				</PaddedDiscountLayout>
			</AnimateHeight>
		</DiscountLayout>
	);
};
