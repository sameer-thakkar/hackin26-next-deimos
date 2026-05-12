import { Box, Icon, Text } from '@headout/eevee';
import LocationFilled from '@headout/onix/web/ui/fill/LocationFilled';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import {
	pickupConfirmClearButtonStyles,
	pickupConfirmLocationButtonContainerMobileStyles,
	pickupConfirmLocationButtonContainerStyles,
	pickupConfirmLocationContentStyles,
	pickupConfirmLocationHeaderStyles,
	pickupConfirmLocationItemStyles,
	pickupConfirmLocationMobileStyles,
	pickupConfirmLocationStyles,
	pickupResultIconStyles,
	pickupResultItemDetailsStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TConfirmLocationSkeletonLoaderProps } from 'Components/common/pickupFieldCheckout/types';
import RenderOneOf from 'Components/common/renderOneOf';
import SkeletonLoader from 'Components/common/skeletonLoader';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

const ConfirmLocationSkeletonLoader = ({
	isMobile = false,
}: TConfirmLocationSkeletonLoaderProps) => {
	const intl = useIntlAdapter();
	return (
		<>
			<Conditional if={isMobile}>
				<Box className={pickupConfirmLocationHeaderStyles}>
					<Text textStyle='subheading.large' color='core.grey.900'>
						{intl.t(
							'PICKUP_FIELD_CHECKOUT.PICKUP_CONFIRM_LOCATION_POPUP.TITLE',
						)}
					</Text>
					<Box className={pickupConfirmClearButtonStyles}>
						<SkeletonLoader
							width='48px'
							height='24px'
							borderRadius='8px'
						/>
					</Box>
				</Box>
			</Conditional>
			<Box
				className={
					isMobile
						? pickupConfirmLocationMobileStyles
						: pickupConfirmLocationStyles
				}
			>
				<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
					<Box className={pickupConfirmLocationItemStyles}>
						<Box
							className={pickupResultIconStyles}
							data-selected={false}
						>
							<Icon svg={LocationFilled} height={24} width={24} />
						</Box>
						<Box className={pickupResultItemDetailsStyles}>
							<SkeletonLoader
								width='80%'
								height='20px'
								borderRadius='4px'
								margin='0 0 8px 0'
							/>
							<SkeletonLoader
								width='90%'
								height='16px'
								borderRadius='4px'
							/>
						</Box>
					</Box>
					<Box className={pickupConfirmLocationContentStyles}>
						<SkeletonLoader
							width='70%'
							height='24px'
							borderRadius='4px'
							margin='0 0 4px 0'
						/>
						<SkeletonLoader
							width='85%'
							height='16px'
							borderRadius='4px'
							className={css({
								transform: 'translateY(4px)',
							})}
						/>
					</Box>
				</RenderOneOf>
				<Conditional if={isMobile}>
					<SkeletonLoader
						width='100%'
						height='60px'
						borderRadius='8px'
					/>
				</Conditional>
				<Box
					className={
						isMobile
							? pickupConfirmLocationButtonContainerMobileStyles
							: pickupConfirmLocationButtonContainerStyles
					}
				>
					<SkeletonLoader
						width='100%'
						height='48px'
						borderRadius='8px'
					/>
				</Box>
			</Box>
			<Conditional if={!isMobile}>
				<SkeletonLoader width='100%' height='60px' borderRadius='0px' />
			</Conditional>
		</>
	);
};

export default ConfirmLocationSkeletonLoader;
