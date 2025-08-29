import TextBlock from '@headout/aer/src/atoms/TextBlock';
import Container from '@headout/aer/src/layout/Container';
import { Box } from '@headout/eevee';

import {
	pickupFieldSubHeadingMobileStyles,
	pickupFieldSubHeadingStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TPickupFieldHeaderProps } from 'Components/common/pickupFieldCheckout/types';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PickupFieldHeader = ({ isMobile = false }: TPickupFieldHeaderProps) => {
	return (
		<>
			<Container direction='col'>
				<TextBlock
					as='h2'
					className='block'
					color={colors.GREY['44']}
					typeSetLabel={
						isMobile
							? TYPE_LABELS.HEADING_SMALL
							: TYPE_LABELS.HEADING_LARGE
					}
				>
					{strings.PICKUP_FIELD_CHECKOUT.HEADER_TITLE}
				</TextBlock>
				<Box
					className={
						isMobile
							? pickupFieldSubHeadingMobileStyles
							: pickupFieldSubHeadingStyles
					}
				>
					{strings.PICKUP_FIELD_CHECKOUT.HEADER_SUBTITLE}
				</Box>
			</Container>
		</>
	);
};

export default PickupFieldHeader;
