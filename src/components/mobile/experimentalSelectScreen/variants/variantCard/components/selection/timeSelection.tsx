import React from 'react';

import { SelectClock } from 'Assets/svg/selectClock';

import { trackEvent } from 'Utils/analytics';

import { BOOKING_STAGES } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { SelectionItem } from './selectionItem';

export const TimeSelection = ({
	selectedDate,
	changeBookingState,
	selectedTime,
	cardIndex,
	subtext,
	timeText,
	tourId,
	showItem,
}: any) => {
	return (
		<SelectionItem
			isNotClickable={!!subtext}
			icon={SelectClock}
			title={subtext ?? strings.VP_TITLE_SELECT_TIME_SLOT}
			disabled={Boolean(subtext)}
			onClick={(e: any) => {
				if (subtext) {
					trackEvent({
						eventName: 'Dead Click Captured',
						'Field Name': 'Time',
						Ranking: cardIndex + 1,
						tourId: tourId,
					});
					return;
				}

				e.stopPropagation();
				e.preventDefault();

				trackEvent({
					eventName: 'Variant Card Field Clicked',
					'Field Name': 'Time',
					Ranking: cardIndex + 1,
				});
				if (subtext) return;
				changeBookingState(BOOKING_STAGES.TIME_SELECTION);
			}}
			text={timeText}
			subtext={subtext}
			showItem={showItem}
			isNextTab={!selectedTime && selectedDate}
		/>
	);
};
