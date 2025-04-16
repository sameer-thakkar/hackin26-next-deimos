import { Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { DiscountTagOpener } from 'Assets/svg/discountTagOpener';
import { BadgeSvg } from 'Assets/svg/productCard';

import Conditional from '../conditional';
import { SavedTag } from '../priceBlock';

import { DiscountTextContainer, StyledDiscountBadgeContainer } from './styles';

export type TDiscountTagProps = {
	discount: string | number;
	pointLeft?: boolean;
	showNewLeftPointedDiscountTag?: boolean;
};

const DiscountTag = ({
	discount,
	pointLeft = true,
	showNewLeftPointedDiscountTag = false,
}: TDiscountTagProps) => {
	if (showNewLeftPointedDiscountTag) {
		return (
			<Box
				className={css({
					display: 'flex',
					flexDirection: 'row',
					'& div#discount-tag': {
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
						textStyle:
							'Semantics/UI Label/Small (Heavy) !important',
					},
				})}
			>
				<DiscountTagOpener height={20} />
				<SavedTag id='discount-tag'>{discount}</SavedTag>
			</Box>
		);
	}

	return (
		<StyledDiscountBadgeContainer
			data-qa-marker='qaid-discount-tag'
			$shouldPointLeft={pointLeft}
		>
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
