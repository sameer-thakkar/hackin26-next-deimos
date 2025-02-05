import React, { useRef, useState } from 'react';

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
}: seatmapSeatDetailsProps) => {
	const selfRef = useRef<HTMLDivElement>(null);
	const [isDeleted, setDeleted] = useState(false);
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
				<div className='container-column'>
					<SeatDetails seatColor={color} hasDesc={description}>
						<div className='seat-location'>
							<div className='seat-description'>
								<div className='seat-color' />
								<div className='seat-name'>
									{row}
									{seat}
								</div>
							</div>
							<div className='seat-section'>{section}</div>
						</div>
						<div className='seat-price'>
							{retailPriceWithoutCurrency <
								originalPriceWithoutCurrency && (
								<div className='scratch-price'>
									{originalPrice}
								</div>
							)}
							<div className='discounted-price'>
								{priceWithCurrency}
							</div>
						</div>
					</SeatDetails>
					<SeatDescription>{description}</SeatDescription>
				</div>
				<Conditional if={onCloseClick}>
					<div className='delete-icon' onClick={handleSeatRemove}>
						<TrashCircle />
					</div>
				</Conditional>
			</SeatDetailsWrapper>
			<Conditional if={isUndoSeat}>
				<DummyPlaceHolder height={description ? 120 : 80} />
			</Conditional>
		</SlideOutAndDeleteWrapper>
	);
};

export default SeatmapSeatDetails;
