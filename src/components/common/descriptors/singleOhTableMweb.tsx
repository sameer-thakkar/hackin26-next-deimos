import { useMemo } from 'react';
import dynamic from 'next/dynamic';

import { strings } from '@headout/aqua';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { getValidDates } from 'Components/common/poiHolidayBanner/utils';
import type { TOperatingDaySchedule } from 'Components/desktop/operatingHoursTable/type';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { SingleMwebDrawerContainer } from './style';

const PoiHolidayBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: "poiHolidayBanner" */
			'Components/common/poiHolidayBanner'
		),
);
const OhMwebTable = dynamic(
	() => import('Components/mobile/operatingHoursTable/table'),
	{
		ssr: false,
	},
);

type TSingleOhTableProps = {
	poiName: string;
	closeCallback: () => void;
	daySchedules: TOperatingDaySchedule[];
	lang: string;
	timezone: string;
	holidays?: string[];
	freeEntryDays?: string[];
};

const SingleOhTableMweb = ({
	poiName,
	closeCallback,
	daySchedules,
	lang,
	timezone,
	holidays,
	freeEntryDays,
}: TSingleOhTableProps) => {
	const validHolidays = useMemo(
		() => getValidDates(holidays ?? []),
		[holidays],
	);
	const validFreeEntryDays = useMemo(
		() => getValidDates(freeEntryDays ?? []),
		[freeEntryDays],
	);

	return (
		<SingleMwebDrawerContainer>
			<div className='drawer-header'>
				<div>
					<LSpan className='block poi-name'>{poiName}</LSpan>
					<LSpan className='block oh-name'>
						{strings.OPERATING_HOURS}
					</LSpan>
				</div>

				<button className='close-btn' onClick={closeCallback}>
					<CloseIcon className='close-icon' />
				</button>
			</div>

			<div className='oh-drawer-content'>
				<OhMwebTable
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
		</SingleMwebDrawerContainer>
	);
};

export default SingleOhTableMweb;
