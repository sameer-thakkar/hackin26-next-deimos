import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import classNames from 'classnames';

import { strings } from '@headout/aqua';

import Conditional from 'Components/common/conditional';
import type { TComboDaySchedule } from 'Components/common/descriptors/interface';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { getValidDates } from 'Components/common/poiHolidayBanner/utils';
import OhDwebTable from 'Components/desktop/operatingHoursTable/table';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

const PoiHolidayBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: "poiHolidayBanner" */
			'Components/common/poiHolidayBanner'
		),
);

type TComboOhTableDwebProps = {
	daySchedules: TComboDaySchedule[];
	closeCallback: () => void;
	lang: string;
	timezone: string;
	holidays?: Record<string, string[]>;
	freeEntryDays?: Record<string, string[]>;
};

const ComboOhTableDweb = ({
	daySchedules,
	closeCallback,
	lang,
	timezone,
	holidays = {},
	freeEntryDays = {},
}: TComboOhTableDwebProps) => {
	const [selectedIndex, setSelectedIndex] = useState(0);
	const currentOh = useMemo(
		() => daySchedules[selectedIndex],
		[selectedIndex, daySchedules],
	);
	const validHolidays = useMemo(
		() => getValidDates(holidays[currentOh.poiName]),
		[holidays, currentOh],
	);
	const validFreeEntryDays = useMemo(
		() => getValidDates(freeEntryDays[currentOh.poiName]),
		[freeEntryDays, currentOh],
	);

	return (
		<div className='operating-hours-modal is-combo'>
			<div className='modal-header'>
				<LSpan className='block'>{strings.OPERATING_HOURS}</LSpan>
				<button onClick={closeCallback}>
					<CloseIcon className='close-icon' />
				</button>
			</div>

			<div className='modal-tabs'>
				{daySchedules.map(({ poiName }, index) => (
					<button
						key={index}
						className={classNames({
							'modal-tab-item': true,
							selected: poiName === currentOh.poiName,
						})}
						onClick={() => setSelectedIndex(index)}
					>
						{poiName}
					</button>
				))}
			</div>

			<OhDwebTable
				operatingDaySchedules={currentOh.operatingDaySchedules}
				isActiveSchedule
				lang={lang}
				timezone={timezone}
			/>
			<Conditional
				if={!!validHolidays?.length || !!validFreeEntryDays?.length}
			>
				<PoiHolidayBanner
					holidays={validHolidays}
					freeEntryDays={validFreeEntryDays}
				/>
			</Conditional>
		</div>
	);
};

export default ComboOhTableDweb;
