import { Link } from '@headout/eevee';

import { pickupResultsHeaderButtonStyles } from 'Components/common/pickupFieldCheckout/styles';
import type { TViewOnMapCTAProps } from 'Components/common/pickupFieldCheckout/types';

const ViewOnMapCTA = ({
	onClick,
	iconRight,
	iconLeft,
	text,
	linkType,
}: TViewOnMapCTAProps) => {
	return (
		<Link
			as='button'
			text={text}
			onClick={onClick}
			{...(iconRight ? { trailingIcon: iconRight } : {})}
			{...(iconLeft ? { leadingIcon: iconLeft } : {})}
			heavy
			underline={false}
			className={pickupResultsHeaderButtonStyles}
			{...(linkType ? { linkType } : {})}
		/>
	);
};

export default ViewOnMapCTA;
