import { useMemo } from 'react';
import dynamic from 'next/dynamic';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import PoiOHAdditionalInfoBanner from 'Components/common/poiOHAdditionalInfoBanner';
import { getValidDates } from 'Components/common/poiOHAdditionalInfoBanner/utils';
import type { TOperatingDaySchedule } from 'Components/desktop/operatingHoursTable/type';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { SingleMwebDrawerContainer } from './style';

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
	const intl = useIntlAdapter();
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
						{intl.t('OPERATING_HOURS')}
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
				<PoiOHAdditionalInfoBanner
					holidays={validHolidays || []}
					freeEntryDays={validFreeEntryDays || []}
				/>
			</div>
		</SingleMwebDrawerContainer>
	);
};

export default SingleOhTableMweb;
