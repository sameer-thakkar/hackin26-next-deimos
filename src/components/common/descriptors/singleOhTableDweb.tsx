import { useMemo } from 'react';
import dynamic from 'next/dynamic';

import { strings } from '@headout/aqua';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { getValidDates } from 'Components/common/poiHolidayBanner/utils';
import OhDwebTable from 'Components/desktop/operatingHoursTable/table';
import type { TOperatingDaySchedule } from 'Components/desktop/operatingHoursTable/type';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

type TSingleOhTableDweb = {
	poiName: string;
	closeCallback: () => void;
	daySchedules: TOperatingDaySchedule[];
	lang: string;
	timezone: string;
	holidays?: string[];
	freeEntryDays?: string[];
};

const PoiHolidayBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: "poiHolidayBanner" */
			'Components/common/poiHolidayBanner'
		),
);

const SingleOhTableDweb = ({
	poiName,
	closeCallback,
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
		<div className='operating-hours-modal'>
			<div className='modal-header'>
				<LSpan className='block'>
					{poiName}: {strings.OPERATING_HOURS}
				</LSpan>
				<button onClick={closeCallback}>
					<CloseIcon className='close-icon' />
				</button>
			</div>

			<OhDwebTable
				operatingDaySchedules={daySchedules}
				isActiveSchedule={true}
				lang={lang}
				timezone={timezone}
			/>
			<Conditional
				if={!!validHolidays?.length || !!validFreeEntryDays?.length}
			>
				<PoiHolidayBanner
					holidays={validHolidays || []}
					freeEntryDays={validFreeEntryDays || []}
				/>
			</Conditional>
		</div>
	);
};

export default SingleOhTableDweb;
