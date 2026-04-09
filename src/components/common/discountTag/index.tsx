import { token } from '@headout/pixie/tokens';

import { SavedTag } from 'Components/common/priceBlock';

import { DiscountTagOpener } from 'Assets/svg/discountTagOpener';

import { revealedStyles, wrapperStyles } from './styles';

export type TDiscountTagProps = {
	discount: string | number;
	isUnavailable?: boolean;
	isInView?: boolean;
};

const UNAVAILABLE_FILL = token('colors.core.grey.500');

const DiscountTag = ({
	discount,
	isUnavailable,
	isInView = true,
}: TDiscountTagProps) => {
	return (
		<div className={`${wrapperStyles} ${isInView ? revealedStyles : ''}`}>
			<DiscountTagOpener
				height={20}
				{...(isUnavailable && { fill: UNAVAILABLE_FILL })}
			/>
			<SavedTag
				className='discount-tag'
				{...(isUnavailable && {
					style: { backgroundColor: UNAVAILABLE_FILL },
				})}
			>
				{discount}
			</SavedTag>
		</div>
	);
};

export default DiscountTag;
