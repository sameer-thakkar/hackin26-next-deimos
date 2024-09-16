import { BadgeSvg } from 'Assets/svg/productCard';

import Conditional from '../conditional';

import { DiscountTextContainer, StyledDiscountBadgeContainer } from './styles';

export type TDiscountTagProps = {
	discount: string | number;
	pointLeft?: boolean;
};

const DiscountTag = ({ discount, pointLeft = true }: TDiscountTagProps) => {
	return (
		<StyledDiscountBadgeContainer $shouldPointLeft={pointLeft}>
			<Conditional if={pointLeft}>
				<BadgeSvg />
			</Conditional>
			<DiscountTextContainer>
				<p className='discount-text'>{discount}</p>
			</DiscountTextContainer>
			<Conditional if={!pointLeft}>
				<BadgeSvg />
			</Conditional>
		</StyledDiscountBadgeContainer>
	);
};

export default DiscountTag;
