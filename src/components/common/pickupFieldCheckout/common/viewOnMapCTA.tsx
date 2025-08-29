import { Link } from '@headout/eevee';

import { pickupResultsHeaderButtonStyles } from 'Components/common/pickupFieldCheckout/styles';
import type { TViewOnMapCTAProps } from 'Components/common/pickupFieldCheckout/types';

const ViewOnMapCTA = ({
	onClick,
	iconRight,
	iconLeft,
	text,
}: TViewOnMapCTAProps) => {
	return (
		<Link
			as='button'
			text={text}
			onClick={onClick}
			trailingIcon={iconRight}
			leadingIcon={iconLeft}
			heavy
			underline={false}
			className={pickupResultsHeaderButtonStyles}
		/>
	);
};

export default ViewOnMapCTA;
