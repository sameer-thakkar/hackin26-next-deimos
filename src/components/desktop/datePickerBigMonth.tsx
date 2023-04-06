import React from 'react';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

const DatePickerBigMonth = ({
    month,
    ranking,
    id,
    flowType,
    mbName
}: any) => {
	const monthRef = React.useRef(null);
	const [isVisibilityTracked, setTrackVisibility] = React.useState(false);
	const isOnScreen = useOnScreen({ ref: monthRef });

	React.useEffect(() => {
		if (!isVisibilityTracked && isOnScreen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.CALENDAR_MONTH_VISIBLE,
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
				[ANALYTICS_PROPERTIES.MB_NAME]:
					mbName === 'Headout' ? null : mbName,
				[ANALYTICS_PROPERTIES.MONTH]: month.name,
				[ANALYTICS_PROPERTIES.RANKING]: ranking,
			});
			setTrackVisibility(true);
		}
	}, [isOnScreen]);

	return (
		<div className='month-wrapper' ref={monthRef}>
			<div className='month-title'>
				<span>{month.name}</span>
			</div>
			<div className='date-list'>{month.dates}</div>
		</div>
	);
};

export default DatePickerBigMonth;
