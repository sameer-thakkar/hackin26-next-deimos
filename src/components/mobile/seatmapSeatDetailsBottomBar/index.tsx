import { useEffect, useState } from 'react';

import Button from '@headout/aer/src/atoms/Button';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { seatmapSeatDetailsBottomBarProps } from 'Components/mobile/seatmapSeatDetailsBottomBar/interface';
import {
	BottomBarDetails,
	NextButtonWrapper,
	SeatCountWrapper,
	SelectionPageBottomBar,
} from 'Components/mobile/seatmapSeatDetailsBottomBar/styles';

import { SeatIcon } from 'Assets/svg/selectScreen';

import { capitalizeFirstLetter } from 'Utils/stringUtils';

import { strings } from 'Constants/strings';

const SeatmapSeatDetailsBottomBar = ({
	handleToggleView,
	selectedSeats,
	totalPrice,
	scratchPrice,
	totalPriceWithoutCurrency,
	scratchPriceWithoutCurrency,
	collapsed,
	nextButtonClicked,
	onNextClick,
}: seatmapSeatDetailsBottomBarProps) => {
	const SEAT_COUNT_INTERACTION_DURATION = 350;
	const [isLoading, setLoading] = useState(false);
	const [seatCount, setSeatCount] = useState(selectedSeats?.length ?? 1);

	useEffect(() => {
		const seatCountList = document.querySelector('.seat-count-list');
		const seatCountContainer = document.querySelector(
			'.seat-count-wrapper',
		);
		if (
			!seatCountList ||
			!seatCountContainer ||
			!selectedSeats ||
			selectedSeats?.length === seatCount ||
			selectedSeats?.length === 0
		)
			return;
		if (selectedSeats?.length > seatCount) {
			seatCountContainer.classList.add('pulsate-fwd');
			setTimeout(() => {
				seatCountContainer.classList.remove('pulsate-fwd');
				setSeatCount(selectedSeats?.length);
			}, SEAT_COUNT_INTERACTION_DURATION);
		}
	}, [selectedSeats, seatCount]);

	useEffect(() => {
		if (isLoading && !nextButtonClicked) {
			setLoading(false);
		}
	}, [isLoading, nextButtonClicked]);

	return (
		<SelectionPageBottomBar>
			<SeatCountWrapper
				onClick={handleToggleView}
				seatCount={selectedSeats?.length ?? 1}
			>
				<SeatIcon />
				<div className='seat-count-wrapper'>
					<span className='seat-count-list'>
						{Array.from(
							{ length: (selectedSeats?.length ?? 1) + 1 },
							(_, i) => i + 1,
						).map(idx => (
							<span
								className='seat-count'
								key={`seat-count-${idx}`}
							>
								{idx}
							</span>
						))}
					</span>
				</div>
			</SeatCountWrapper>
			<BottomBarDetails onClick={handleToggleView}>
				<Conditional
					if={scratchPriceWithoutCurrency > totalPriceWithoutCurrency}
				>
					<LSpan className='scratch-price'>{scratchPrice}</LSpan>
				</Conditional>
				<Conditional if={totalPrice}>
					<LSpan className='price-block'>{totalPrice}</LSpan>
				</Conditional>
				<div className='drawer-toggle'>
					{collapsed
						? strings.LTT.VIEW_SELECTED_SEATS
						: strings.LTT.BACK_TO_SEATMAP}
				</div>
			</BottomBarDetails>
			<NextButtonWrapper>
				<Button
					size='medium'
					variant='primary'
					color='purps'
					isLoading={isLoading}
					text={capitalizeFirstLetter(strings.CMN_NEXT.toLowerCase())}
					height='4.4rem'
					width='15.2rem'
					onClick={() => {
						setLoading(true);
						onNextClick?.();
					}}
				/>
			</NextButtonWrapper>
		</SelectionPageBottomBar>
	);
};

export default SeatmapSeatDetailsBottomBar;
