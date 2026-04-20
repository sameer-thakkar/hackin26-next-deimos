import { useMemo } from 'react';

import { Box } from '@headout/eevee';

import PoiOHAdditionalInfoBanner from 'Components/common/poiOHAdditionalInfoBanner';
import { getValidDates } from 'Components/common/poiOHAdditionalInfoBanner/utils';
import OhDwebTable from 'Components/desktop/operatingHoursTable/table';
import type { TOperatingDaySchedule } from 'Components/desktop/operatingHoursTable/type';

type TSingleOhTableDweb = {
	daySchedules: TOperatingDaySchedule[];
	lang: string;
	timezone: string;
	holidays?: string[];
	freeEntryDays?: string[];
};

const SingleOhTableDweb = ({
	daySchedules,
	lang,
	timezone,
	holidays,
	freeEntryDays,
}: TSingleOhTableDweb) => {
	const validHolidays = useMemo(
		() => getValidDates(holidays ?? []),
		[holidays],
	);
	const validFreeEntryDays = useMemo(
		() => getValidDates(freeEntryDays ?? []),
		[freeEntryDays],
	);
	return (
		<Box className='operating-hours-modal'>
			<OhDwebTable
				operatingDaySchedules={daySchedules}
				isActiveSchedule={true}
				lang={lang}
				timezone={timezone}
			/>
			<PoiOHAdditionalInfoBanner
				holidays={validHolidays || []}
				freeEntryDays={validFreeEntryDays || []}
			/>
		</Box>
	);
};

export default SingleOhTableDweb;
