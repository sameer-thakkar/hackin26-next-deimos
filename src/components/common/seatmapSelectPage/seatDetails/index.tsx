import React, { useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import type { seatmapSeatDetailsProps } from 'Components/common/seatmapSelectPage/seatDetails/interface';
import {
	DummyPlaceHolder,
	SeatDescription,
	SeatDetails,
	SeatDetailsWrapper,
} from 'Components/common/seatmapSelectPage/seatDetails/styles';
import SlideOutAndDeleteWrapper from 'Components/common/slideOutAndDeleteWrapper';

import { TrashCircle } from 'Assets/svg/mobile/bookingPage';

import { getSeatMapExperimentBucket } from 'Utils/stateUtils';

import { VFS_ENABLED_TOUR_IDS } from 'Constants/experiments';

import { SeatViewCta } from './seatViewCta';

const containerStyles = css({
	display: 'flex',
	gap: 'space.4',
	width: '100%',
	alignItems: 'center',
});

const wrapperStyles = css({
	flex: 1,
});

const SeatmapSeatDetails = ({
	id,
	row,
	seat,
	seatDetails,
	section,
	priceWithCurrency,
	color,
	originalPrice,
	description,
	onCloseClick,
	isInvalid,
	cleared,
	idx,
	isUndoSeat,
	onSeatViewClick,
}: seatmapSeatDetailsProps) => {
	const selfRef = useRef<HTMLDivElement>(null);
	const [isDeleted, setDeleted] = useState(false);

	const router = useRouter();

	const hasVfs =
		useSelector(state => getSeatMapExperimentBucket(state)) ===
			'TREATMENT' &&
		VFS_ENABLED_TOUR_IDS.includes(String(router?.query?.id));

	const handleSeatRemove = () => {
		setDeleted(true);
		setTimeout(() => {
			onCloseClick?.(id);
		}, 600);
	};

	const {
		originalPrice: originalPriceWithoutCurrency,
		price: retailPriceWithoutCurrency,
	} = seatDetails;
	return (
		<SlideOutAndDeleteWrapper
			targetRef={selfRef}
			isDeleted={isDeleted || (cleared ?? false)}
			additionHeightForDummy={isInvalid ? 14 : 12}
			transformDuration='300ms'
			transformTo='translateX(-100%)'
			transformTimingFunction='cubic-bezier(0.7,0,0.3,1)'
			transformDelay={`${idx * 40}ms`}
			slidDuration='250ms'
			slidTimingFunction='cubic-bezier(0.7,0,0.3,1)'
			animateHeight
		>
			<SeatDetailsWrapper
				ref={selfRef}
				isInvalid={isInvalid}
				idx={idx}
				isUndoSeat={isUndoSeat}
			>
				<Box className='container-column'>
					<Box className={containerStyles}>
						<Box className={wrapperStyles}>
							<SeatDetails
								seatColor={color}
								hasDesc={description}
							>
								<Box className='seat-location'>
									<Box className='seat-description'>
										<Box className='seat-color' />
										<Box className='seat-name'>
											{row}-{seat}
										</Box>
									</Box>
									<Box className='seat-section'>
										{section}
									</Box>
								</Box>
								<Box className='seat-price'>
									{retailPriceWithoutCurrency <
										originalPriceWithoutCurrency && (
										<Box className='scratch-price'>
											{originalPrice}
										</Box>
									)}
									<Box className='discounted-price'>
										{priceWithCurrency}
									</Box>
								</Box>
							</SeatDetails>
							<SeatDescription>{description}</SeatDescription>
						</Box>
						<Conditional if={onCloseClick}>
							<Box
								className='delete-icon'
								onClick={handleSeatRemove}
							>
								<TrashCircle />
							</Box>
						</Conditional>
					</Box>
					<Conditional if={hasVfs}>
						<SeatViewCta
							onSeatViewClick={onSeatViewClick}
							row={row ?? ''}
							seat={seat ?? ''}
							section={section ?? ''}
							index={idx}
						/>
					</Conditional>
				</Box>
			</SeatDetailsWrapper>
			<Conditional if={isUndoSeat}>
				<DummyPlaceHolder height={description ? 120 : 80} />
			</Conditional>
		</SlideOutAndDeleteWrapper>
	);
};

export default SeatmapSeatDetails;
