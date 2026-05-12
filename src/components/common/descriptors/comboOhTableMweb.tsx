import { useMemo, useRef, useState } from 'react';
import classNames from 'classnames';

import type { TComboDaySchedule } from 'Components/common/descriptors/interface';
import { ComboMwebDrawerContainer } from 'Components/common/descriptors/style';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PoiOHAdditionalInfoBanner from 'Components/common/poiOHAdditionalInfoBanner';
import { getValidDates } from 'Components/common/poiOHAdditionalInfoBanner/utils';
import OhMwebTable from 'Components/mobile/operatingHoursTable/table';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { truncateWithEllipsis } from 'Utils/gen';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

type TComboOhTableMwebProps = {
	daySchedules: TComboDaySchedule[];
	closeCallback: () => void;
	lang: string;
	timezone: string;
	holidays?: Record<string, string[]>;
	freeEntryDays?: Record<string, string[]>;
};

const ComboOhTableMweb = ({
	daySchedules,
	closeCallback,
	lang,
	timezone,
	holidays = {},
	freeEntryDays = {},
}: TComboOhTableMwebProps) => {
	const intl = useIntlAdapter();
	const [selectedIndex, setSelectedIndex] = useState(0);
	const tabRefs = useRef<HTMLButtonElement[]>([]);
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
		<ComboMwebDrawerContainer>
			<div className='drawer-header'>
				<div>
					<LSpan className='block oh-name'>
						{intl.t('OPERATING_HOURS')}
					</LSpan>
				</div>

				<button className='close-btn' onClick={closeCallback}>
					<CloseIcon className='close-icon' />
				</button>
			</div>

			<div className='drawer-tabs-wrapper'>
				<div className='drawer-tabs'>
					{daySchedules.map(({ poiName }, index) => (
						<button
							key={index}
							className={classNames({
								'drawer-tab-item': true,
								selected: poiName === currentOh.poiName,
							})}
							ref={el => {
								tabRefs.current[index] = el!;
							}}
							onClick={() => {
								setSelectedIndex(index);
								tabRefs.current[index]?.scrollIntoView({
									behavior: 'smooth',
									inline: 'center',
								});
							}}
						>
							{truncateWithEllipsis({
								text: poiName,
								limit: 32,
							})}
						</button>
					))}
				</div>
			</div>

			<div className='oh-drawer-content'>
				<OhMwebTable
					operatingDaySchedules={currentOh.operatingDaySchedules}
					isActiveSchedule
					lang={lang}
					timezone={timezone}
				/>
				<div className='poi-oh-additional-info-banner-wrapper'>
					<PoiOHAdditionalInfoBanner
						holidays={validHolidays ?? []}
						freeEntryDays={validFreeEntryDays ?? []}
					/>
				</div>
			</div>
		</ComboMwebDrawerContainer>
	);
};

export default ComboOhTableMweb;
