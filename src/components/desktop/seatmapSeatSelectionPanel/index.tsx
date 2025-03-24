import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { Button } from '@headout/eevee';

import LinkCTA from 'Components/common/linkCTA';
import DateTimeDetails from 'Components/common/seatmapSelectPage/dateTimeDetails';
import SeatmapSeatsContainer from 'Components/common/seatmapSelectPage/seatsContainer';
import type { seatmapSeatSelectionPanelProps } from 'Components/desktop/seatmapSeatSelectionPanel/interface';
import {
	BottomBar,
	PanelWrapper,
	TourHeader,
} from 'Components/desktop/seatmapSeatSelectionPanel/styles';

import { getTotalPriceForAllSeats } from 'Utils/bookingUtils';
import { getProduct } from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';

import { HARRY_POTTER_CURSED_CHILD_TGID } from 'Constants/constants';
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
	hasPromotionBanner,
}: seatmapSeatSelectionPanelProps) => {
	const savedSeats = useRef([]);
	const product = useSelector(state => getProduct(state, tgid));
	const { name } = product;
	const {
		totalPrice,
		scratchPrice,
		totalPriceWithoutCurrency,
		scratchPriceWithoutCurrency,
	} = getTotalPriceForAllSeats(selectedSeats, currency);

	const [isLoading, setLoading] = useState(false);

	useEffect(() => {
		if (isLoading && !nextButtonClicked) {
			setLoading(false);
		}
	}, [isLoading, nextButtonClicked]);

	return (
		<PanelWrapper
			hasPromotionBanner={hasPromotionBanner}
			closing={isClosing}
		>
			<TourHeader
				$isOverflowing={String(tgid) === HARRY_POTTER_CURSED_CHILD_TGID}
			>
				<div className='content'>
					<div className='tour-name'>{name}</div>
					<DateTimeDetails id={tgid} />
				</div>
				<div className='edit-cta'>
					<LinkCTA
						linkType='oceanblue'
						as='button'
						text={strings.LTT.EDIT}
						underline={false}
						size='regular'
						heavy
						onClick={onEdit}
					/>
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
						{scratchPriceWithoutCurrency >
							totalPriceWithoutCurrency && (
							<div className='scratch-price'>{scratchPrice}</div>
						)}
						<div className='price'>{totalPrice}</div>
					</div>
				</div>
				<Button
					as={'button'}
					state={isLoading ? 'loading' : 'default'}
					primaryText={capitalizeFirstLetter(
						strings.CMN_NEXT.toLowerCase(),
					)}
					onClick={() => {
						setLoading(true);
						!nextButtonClicked && onNextClick();
					}}
					data-qa-marker={'seatmap-selection-panel-next-button'}
					data-qa-id={'seatmap-selection-panel-next-button'}
				/>
			</BottomBar>
		</PanelWrapper>
	);
};

export default SeatmapSeatSelectionPanel;
