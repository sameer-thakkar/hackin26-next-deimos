import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import { Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';

import { getHumanReadableDate } from 'Utils/dateUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import { poiHolidayBannerStylesRecipe } from './styles';
import type { TPoiHolidayBannerProps } from './types';

const PoiHolidayBanner = ({
	holidays = [],
	freeEntryDays = [],
}: TPoiHolidayBannerProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const lang = useSelector(state => getCurrentLanguageCode(state));
	const bannerStyles = poiHolidayBannerStylesRecipe();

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
			<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
				<Text
					textStyle='Semantics/Subheading/Regular'
					color='semantic.text.grey.1'
					marginBottom='space.2'
				>
					{strings.PP_HEADING_ADD_INFO}
				</Text>
				<Text
					textStyle='Semantics/Subheading/Small'
					color='semantic.text.grey.1'
					marginBottom='space.4'
				>
					{strings.PP_HEADING_ADD_INFO}
				</Text>
			</RenderOneOf>
			<ul className={bannerStyles.list}>
				<Conditional if={!!holidays.length}>
					<li className={bannerStyles.listItem}>
						<Text
							textStyle='Semantics/Para/Small'
							color='semantic.text.grey.2'
						>
							{strings.CLOSED_ON} {formattedHolidaysString}.
						</Text>
					</li>
				</Conditional>
				<Conditional if={!!freeEntryDays.length}>
					<li className={bannerStyles.listItem}>
						<Text
							textStyle='Semantics/Para/Small'
							color='semantic.text.grey.2'
						>
							{strings.FREE_ENTRY_ON}{' '}
							{formattedFreeEntryDaysString}.
						</Text>
					</li>
				</Conditional>
			</ul>
		</div>
	);
};

export default PoiHolidayBanner;
