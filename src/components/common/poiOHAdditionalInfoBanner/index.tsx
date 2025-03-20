import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import Conditional from 'Components/common/conditional';
import ListItem from 'Components/common/poiOHAdditionalInfoBanner/components/ListItem';

import { getHumanReadableDate } from 'Utils/dateUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import { poiOHAdditionalInfoBannerStylesRecipe } from './styles';
import type { TPoiHolidayBannerProps } from './types';

const PoiOHAdditionalInfoBanner = ({
	holidays = [],
	freeEntryDays = [],
}: TPoiHolidayBannerProps) => {
	const lang = useSelector(state => getCurrentLanguageCode(state));
	const bannerStyles = poiOHAdditionalInfoBannerStylesRecipe();

	const formattedHolidaysString = useMemo(() => {
		const formattedHolidays = holidays.map(holiday =>
			getHumanReadableDate(holiday, lang, 'Do MMM YYYY'),
		);

		if (formattedHolidays.length === 1) {
			return formattedHolidays[0];
		}

		return `${formattedHolidays
			.slice(0, formattedHolidays.length - 1)
			.join(', ')} ${strings.AND} ${
			formattedHolidays[formattedHolidays.length - 1]
		}`;
	}, [holidays, lang]);

	const formattedFreeEntryDaysString = useMemo(() => {
		const formattedFreeEntryDays = freeEntryDays.map(freeEntryDay =>
			getHumanReadableDate(freeEntryDay, lang, 'Do MMM YYYY'),
		);

		if (formattedFreeEntryDays.length === 1) {
			return formattedFreeEntryDays[0];
		}

		return `${formattedFreeEntryDays
			.slice(0, formattedFreeEntryDays.length - 1)
			.join(', ')} ${strings.AND} ${
			formattedFreeEntryDays[formattedFreeEntryDays.length - 1]
		}`;
	}, [freeEntryDays, lang]);

	return (
		<div className={bannerStyles.root}>
			<ul className={bannerStyles.list}>
				<ListItem text={strings.TIMEZONE_INFO} />
				<Conditional if={!!holidays.length}>
					<ListItem
						text={`${strings.CLOSED_ON} ${formattedHolidaysString}.`}
					/>
				</Conditional>
				<Conditional if={!!freeEntryDays.length}>
					<ListItem
						text={`${strings.FREE_ENTRY_ON} ${formattedFreeEntryDaysString}.`}
					/>
				</Conditional>
			</ul>
		</div>
	);
};

export default PoiOHAdditionalInfoBanner;
