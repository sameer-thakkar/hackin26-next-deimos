import AnimateHeight from 'react-animate-height';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

import { useDelay } from 'Hooks/useDelay';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { useDiscountContext } from '../hooks/useDiscountContext';

import { PriceDetail } from './PriceDetail';

const Layout = styled.div`
	${getRemValuesForStyling({
		padding: 16,
	})}
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
	background: linear-gradient(90deg, #f2fdeb 0%, rgba(242, 253, 235, 0) 100%);
	border-top: 1px dashed ${colors.GREY_DS.G6};
	border-bottom: 1px solid ${colors.GREY_DS.G6};
`;

export const Discount = ({ id }: { id: string }) => {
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
	} = useDiscountContext({ id });

	const animate = useDelay(50);

	return (
		<AnimateHeight
			height={animate ? 'auto' : 0}
			duration={300}
			easing='cubic-bezier(0, 0, 0.3, 1)'
		>
			<Layout>
				<Conditional if={inventoryDiscount > 0}>
					<PriceDetail
						selection={discountLabel}
						price={`- ${inventoryDiscountAsString}`}
						customTextColor={colors.GREEN_3}
					/>
				</Conditional>
				<Conditional if={walletCreditsUsed > 0}>
					<PriceDetail
						selection={strings.PMPCMN_WALLET_USED}
						price={`- ${walletCreditsAsString}`}
						customTextColor={colors.GREEN_3}
					/>
				</Conditional>
				<Conditional if={promoCodeDiscount}>
					<PriceDetail
						selection={promoCodeLabel}
						price={`- ${discountAsString}`}
						customTextColor={colors.GREEN_3}
					/>
				</Conditional>
				<Conditional if={membershipDiscount > 0}>
					<PriceDetail
						selection={membershipDiscountLabel}
						price={`- ${membershipDiscountAsString}`}
						customTextColor={colors.GREEN_3}
					/>
				</Conditional>
			</Layout>
		</AnimateHeight>
	);
};
