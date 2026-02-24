import { useMemo } from 'react';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import PoiOHAdditionalInfoBanner from 'Components/common/poiOHAdditionalInfoBanner';
import { getValidDates } from 'Components/common/poiOHAdditionalInfoBanner/utils';
import OhDwebTable from 'Components/desktop/operatingHoursTable/table';
import type { TOperatingDaySchedule } from 'Components/desktop/operatingHoursTable/type';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { strings } from 'Constants/strings';

type TSingleOhTableDweb = {
	poiName: string;
	closeCallback: () => void;
	daySchedules: TOperatingDaySchedule[];
	lang: string;
	timezone: string;
	holidays?: string[];
	freeEntryDays?: string[];
};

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
			<PoiOHAdditionalInfoBanner
				holidays={validHolidays || []}
				freeEntryDays={validFreeEntryDays || []}
			/>
		</div>
	);
};

export default SingleOhTableDweb;
