import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import DateTimeDetails from 'Components/common/seatmapSelectPage/dateTimeDetails';
import SeatmapSeatsContainer from 'Components/common/seatmapSelectPage/seatsContainer';
import { seatmapSeatSelectionPanelProps } from 'Components/desktop/seatmapSeatSelectionPanel/interface';
import {
	BottomBar,
	PanelWrapper,
	TourHeader,
} from 'Components/desktop/seatmapSeatSelectionPanel/styles';

import { getTotalPriceWithCurrency } from 'Utils/bookingUtils';
import { getProduct } from 'Utils/stateUtils';

import { BUTTON_LOADER_URL } from 'Constants/constants';
import { strings } from 'Constants/strings';

const SeatmapSeatSelectionPanel = ({
	tgid,
	selectedSeats,
	currency,
	clearSelectedSeats,
	seatRemoved,
	invalidBookableFromSelectedSeats,
	onSeatAdd,
	onEdit,
	onNextClick,
	nextButtonClicked,
	isClosing = false,
}: seatmapSeatSelectionPanelProps) => {
	const savedSeats = useRef([]);
	const product = useSelector(state => getProduct(state, tgid));
	const { name, id } = product;
	const { totalPrice, scratchPrice } = getTotalPriceWithCurrency(
		selectedSeats,
		currency,
	);

	const [isLoading, setLoading] = useState(false);
	const lottieContainerRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (!isLoading || !lottieContainerRef.current) return;
		import('lottie-web').then(lottieWebInstance => {
			lottieWebInstance.default.loadAnimation({
				autoplay: true,
				loop: true,
				renderer: 'svg',
				rendererSettings: { preserveAspectRatio: 'xMidYMid' },
				path: BUTTON_LOADER_URL,
				// @ts-expect-error
				container: lottieContainerRef.current,
			});
		});
	}, [isLoading]);

	useEffect(() => {
		if (isLoading && !nextButtonClicked && lottieContainerRef.current) {
			setLoading(false);
			lottieContainerRef.current.innerHTML = '';
		}
	}, [isLoading, nextButtonClicked]);

	return (
		<PanelWrapper closing={isClosing}>
			<TourHeader>
				<div className='content'>
					<div className='tour-name'>{name}</div>
					<DateTimeDetails id={tgid} />
				</div>
				<div className='edit-cta' onClick={onEdit}>
					{strings.LTT.EDIT}
				</div>
			</TourHeader>
			<SeatmapSeatsContainer
				id={product?.id}
				clearSelectedSeats={clearSelectedSeats}
				seatRemoved={seatRemoved}
				invalidBookableFromSelectedSeats={
					invalidBookableFromSelectedSeats
				}
				currency={currency}
				onSeatAdd={onSeatAdd}
				selectedSeats={selectedSeats}
				savedSeats={savedSeats}
			/>
			<BottomBar
				isLoading={isLoading}
				hasSeats={(selectedSeats && selectedSeats.length > 0) ?? false}
			>
				<div className='price-section'>
					<div className='desc'>{strings.LTT.TOTAL}</div>
					<div className='prices'>
						<div className='scratch-price'>{scratchPrice}</div>
						<div className='price'>{totalPrice}</div>
					</div>
				</div>
				<button
					ref={lottieContainerRef}
					onClick={() => {
						setLoading(true);
						!nextButtonClicked && onNextClick();
					}}
				>
					{!isLoading && strings.CONTINUE}
				</button>
			</BottomBar>
		</PanelWrapper>
	);
};

export default SeatmapSeatSelectionPanel;
