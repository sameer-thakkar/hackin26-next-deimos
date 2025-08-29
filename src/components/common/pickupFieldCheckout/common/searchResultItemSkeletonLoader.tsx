import { Box } from '@headout/eevee';

import {
	pickupResultIconStyles,
	pickupResultItemContentStyles,
	pickupResultItemDetailsStyles,
	pickupResultItemStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import SkeletonLoader from 'Components/common/skeletonLoader';

const PickupSearchResultItemSkeletonLoader = () => (
	<Box className={pickupResultItemStyles}>
		<Box className={pickupResultItemContentStyles}>
			<Box className={pickupResultIconStyles}>
				<SkeletonLoader width='40px' height='40px' borderRadius='4px' />
			</Box>
			<Box className={pickupResultItemDetailsStyles}>
				<SkeletonLoader
					width='50%'
					height='16px'
					borderRadius='4px'
					margin='0 0 8px 0'
				/>
				<SkeletonLoader
					width='75%'
					height='14px'
					borderRadius='4px'
					margin='0 0 8px 0'
				/>
			</Box>
		</Box>
	</Box>
);

export default PickupSearchResultItemSkeletonLoader;
