import { Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { DiscountTagOpener } from 'Assets/svg/discountTagOpener';

import { SavedTag } from '../priceBlock';

export type TDiscountTagProps = {
	discount: string | number;
};

const DiscountTag = ({ discount }: TDiscountTagProps) => {
	return (
		<Box
			className={css({
				display: 'flex',
				flexDirection: 'row',
				alignItems: 'center',
				'& div.discount-tag': {
					borderTopLeftRadius: 'radius.0 !important',
					borderBottomRightRadius: 'radius.4 !important',
					borderBottomLeftRadius: 'radius.0 !important',
					borderTopRightRadius: 'radius.4 !important',
					paddingLeft: '0 !important',
					display: 'flex',
					alignItems: 'center',
					height: '20px',
					backgroundColor: '#088943 !important',
					marginLeft: '-space.1',
					textStyle: 'ui.label.small.heavy !important',
				},
			})}
		>
			<DiscountTagOpener height={20} />
			<SavedTag className='discount-tag'>{discount}</SavedTag>
		</Box>
	);
};

export default DiscountTag;
