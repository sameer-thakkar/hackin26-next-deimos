import { useEffect, useRef, useState } from 'react';

import { strings } from '@headout/aqua';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { seatmapSeatDetailsBottomBarProps } from 'Components/mobile/seatmapSeatDetailsBottomBar/interface';
import {
	BottomBarDetails,
	NextButton,
	SeatCountWrapper,
	SelectionPageBottomBar,
} from 'Components/mobile/seatmapSeatDetailsBottomBar/styles';

import { SeatIcon } from 'Assets/svg/selectScreen';

import { BUTTON_LOADER_URL } from 'Constants/constants';

const SeatmapSeatDetailsBottomBar = ({
	handleToggleView,
	selectedSeats,
	totalPrice,
	scratchPrice,
	collapsed,
	nextButtonClicked,
	onNextClick,
}: seatmapSeatDetailsBottomBarProps) => {
	const DEFAULT_SEAT_COUNT = 1;
	const SEAT_COUNT_INTERACTION_DURATION = 350;
	const lottieContainerRef = useRef<HTMLButtonElement>(null);
	const [isLoading, setLoading] = useState(false);
	const [seatCount, setSeatCount] = useState(selectedSeats?.length ?? 1);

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
		if (selectedSeats?.length === seatCount + 1) {
			const newNumCount = seatCount + 1;
			const newCount = document.createElement('span');
			newCount.classList.add('seat-count');
			newCount.id = `seat-count-${newNumCount}`;
			newCount.innerText = `${newNumCount}`;
			seatCountList.appendChild(newCount);
			seatCountContainer.classList.add('pulsate-fwd');
			// @ts-expect-error
			seatCountList.style.transform = `translateY(-${
				(newNumCount - 1) * 16
			}px)`;
			setTimeout(() => {
				seatCountContainer.classList.remove('pulsate-fwd');
				setSeatCount(selectedSeats?.length);
			}, SEAT_COUNT_INTERACTION_DURATION);
		} else if (selectedSeats?.length === seatCount - 1) {
			const newNumCount = seatCount - 1;
			// @ts-expect-error
			seatCountList.style.transform = `translateY(-${
				(newNumCount - 1) * 16
			}px)`;
			setTimeout(() => {
				const seatCountToDelete = document.querySelector(
					`#seat-count-${seatCount}`,
				);
				if (seatCountToDelete)
					seatCountList.removeChild(seatCountToDelete);
				setSeatCount(selectedSeats?.length);
			}, SEAT_COUNT_INTERACTION_DURATION);
		} else if (selectedSeats?.length > seatCount) {
			for (let i = 2; i <= selectedSeats.length; i++) {
				if (document.getElementById(`seat-count-${i}`)) continue;
				const newCount = document.createElement('span');
				newCount.classList.add('seat-count');
				newCount.id = `seat-count-${i}`;
				newCount.innerText = `${i}`;
				seatCountList.appendChild(newCount);
				// @ts-expect-error
				seatCountList.style.transform = `translateY(-${
					(i - 1) * 16
				}px)`;
			}
			setSeatCount(selectedSeats.length);
		}
	}, [selectedSeats]);

	useEffect(() => {
		if (isLoading && !nextButtonClicked && lottieContainerRef.current) {
			setLoading(false);
			lottieContainerRef.current.innerHTML = '';
		}
	}, [isLoading, nextButtonClicked]);

	return (
		<SelectionPageBottomBar>
			<SeatCountWrapper onClick={handleToggleView}>
				<SeatIcon />
				<div className='seat-count-wrapper'>
					<span className='seat-count-list'>
						<span className='seat-count' id='seat-count-1'>
							{DEFAULT_SEAT_COUNT}
						</span>
					</span>
				</div>
			</SeatCountWrapper>
			<BottomBarDetails onClick={handleToggleView}>
				<LSpan className='scratch-price'>{scratchPrice}</LSpan>
				<Conditional if={totalPrice}>
					<LSpan className='price-block'>{totalPrice}</LSpan>
				</Conditional>
				<div className='drawer-toggle'>
					{collapsed
						? strings.LTT.VIEW_SELECTED_SEATS
						: strings.LTT.BACK_TO_SEATMAP}
				</div>
			</BottomBarDetails>
			<NextButton
				isLoading={isLoading}
				ref={lottieContainerRef}
				onClick={() => {
					setLoading(true);
					onNextClick?.();
				}}
			>
				{!isLoading && strings.CMN_NEXT.toLowerCase()}
			</NextButton>
		</SelectionPageBottomBar>
	);
};

export default SeatmapSeatDetailsBottomBar;
