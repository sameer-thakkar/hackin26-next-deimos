import React from 'react';

import { SeatmapErrorMessageProps } from 'Components/common/seatmapSelectPage/seatErrorMessage/interface';
import { SeatmapErrorWrapper } from 'Components/common/seatmapSelectPage/seatErrorMessage/style';

import { WarningSvg } from 'Assets/svg/checkout/WarningSvg';

const SeatmapErrorMessage = ({
	content,
	isOnSeatmap,
}: SeatmapErrorMessageProps) => {
	return (
		<SeatmapErrorWrapper isOnSeatmap={isOnSeatmap}>
			<div className='icon'>
				<WarningSvg />
			</div>
			<div className='message'>{content}</div>
		</SeatmapErrorWrapper>
	);
};

export default SeatmapErrorMessage;
