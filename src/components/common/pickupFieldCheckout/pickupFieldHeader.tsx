import TextBlock from '@headout/aer/src/atoms/TextBlock';
import Container from '@headout/aer/src/layout/Container';

import type { TPickupFieldHeaderProps } from 'Components/common/pickupFieldCheckout/types';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PickupFieldHeader = ({ isMobile = false }: TPickupFieldHeaderProps) => {
	const intl = useIntlAdapter();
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
					{intl.t('PICKUP_FIELD_CHECKOUT.HEADER_TITLE')}
				</TextBlock>
			</Container>
		</>
	);
};

export default PickupFieldHeader;
