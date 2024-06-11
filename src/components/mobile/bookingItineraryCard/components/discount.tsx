import AnimateHeight from 'react-animate-height';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import { PriceDetail } from 'Components/desktop/bookingItineraryCard/components/PriceDetail';
import { useDiscountContext } from 'Components/desktop/bookingItineraryCard/hooks/useDiscountContext';

import { useDelay } from 'Hooks/useDelay';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

const Layout = styled.div`
	background: linear-gradient(90deg, #f2fdeb 0%, rgba(242, 253, 235, 0) 100%);
	border-top: 1px dashed ${colors.GREY_DS.G6};
	border-bottom: 1px solid ${colors.GREY_DS.G6};
`;

export const PaddedLayout = styled.div`
	${getRemValuesForStyling({ padding: 12 })}
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
`;

export const Discount = ({
	isMobile,
	hasDefaultHeight = false,
}: {
	isMobile: boolean;
	hasDefaultHeight?: boolean;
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
	} = useDiscountContext();

	const animate = useDelay(50);

	return (
		<Layout>
			<AnimateHeight
				height={hasDefaultHeight || animate ? 'auto' : 0}
				duration={300}
				easing='cubic-bezier(0, 0, 0.3, 1)'
			>
				<PaddedLayout>
					<Conditional if={inventoryDiscount > 0}>
						<PriceDetail
							selection={discountLabel}
							price={`- ${inventoryDiscountAsString}`}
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
				</PaddedLayout>
			</AnimateHeight>
		</Layout>
	);
};
