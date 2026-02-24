import { useMemo, useState } from 'react';
import classNames from 'classnames';

import type { TComboDaySchedule } from 'Components/common/descriptors/interface';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PoiOHAdditionalInfoBanner from 'Components/common/poiOHAdditionalInfoBanner';
import { getValidDates } from 'Components/common/poiOHAdditionalInfoBanner/utils';
import OhDwebTable from 'Components/desktop/operatingHoursTable/table';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { strings } from 'Constants/strings';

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
			<PoiOHAdditionalInfoBanner
				holidays={validHolidays ?? []}
				freeEntryDays={validFreeEntryDays ?? []}
			/>
		</div>
	);
};

export default ComboOhTableDweb;
