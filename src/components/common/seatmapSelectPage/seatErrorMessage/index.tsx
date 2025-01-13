import React from 'react';
import { useSelector } from 'react-redux';

import { strings } from '@headout/aqua';

import type { SeatmapErrorMessageProps } from 'Components/common/seatmapSelectPage/seatErrorMessage/interface';
import { SeatmapErrorWrapper } from 'Components/common/seatmapSelectPage/seatErrorMessage/style';

import { WarningSvg } from 'Assets/svg/checkout/WarningSvg';

const SeatmapErrorMessage = ({
	content,
	isOnSeatmap,
}: SeatmapErrorMessageProps) => {
	const {
		minSeats,
		maxSeats,
		modifiedInvalidBookableFromSelectedSeats:
			invalidBookableFromSelectedSeats,
	} = useSelector(
		(state: any) => state?.selectedSeatsValidationDetails ?? {},
	);

	const errorSeat = Object.keys(invalidBookableFromSelectedSeats ?? {})?.[0];
	const { unvalidityReason } =
		invalidBookableFromSelectedSeats?.[errorSeat] ?? {};

	const errorMessageTemplate =
		strings.SEATMAP_SEATS_SELECTION[unvalidityReason ?? 'ERROR_MESSAGE'];
	const errorMessage =
		unvalidityReason == 'INVALID_QUANTITY_SELECTED'
			? strings.formatString(errorMessageTemplate, minSeats, maxSeats)
			: errorMessageTemplate;

	return (
		<SeatmapErrorWrapper isOnSeatmap={isOnSeatmap}>
			<div className='icon'>
				<WarningSvg />
			</div>
			<div className='message'>{content ?? errorMessage}</div>
		</SeatmapErrorWrapper>
	);
};

export default SeatmapErrorMessage;
