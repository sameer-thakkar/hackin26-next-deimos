import { useMemo } from 'react';

import { ETabVariant, Tabs } from '@headout/espeon/components/common/Tabs';

import type { TComboDaySchedule } from 'Components/common/descriptors/interface';
import { comboOhTabRootOverrideStyles } from 'Components/common/descriptors/style';
import PoiOHAdditionalInfoBanner from 'Components/common/poiOHAdditionalInfoBanner';
import { getValidDates } from 'Components/common/poiOHAdditionalInfoBanner/utils';
import OhDwebTable from 'Components/desktop/operatingHoursTable/table';

type TComboOhTableDwebProps = {
	daySchedules: TComboDaySchedule[];
	lang: string;
	timezone: string;
	holidays?: Record<string, string[]>;
	freeEntryDays?: Record<string, string[]>;
};

const ComboOhTableDweb = ({
	daySchedules,
	lang,
	timezone,
	holidays = {},
	freeEntryDays = {},
}: TComboOhTableDwebProps) => {
	const tabListItems = useMemo(
		() =>
			daySchedules.map(({ poiName }) => ({
				label: poiName,
				id: poiName,
			})),
		[daySchedules],
	);

	return (
		<Tabs
			tabListItems={tabListItems}
			hideNavigationArrows
			variant={ETabVariant.Large}
			tabsGap={24}
			defaultTextColor='core.grey.600'
			activeTextColor='core.grey.800'
			tabContainerBorderColor='core.grey.300'
			tabRootOverrideStyles={comboOhTabRootOverrideStyles}
			initialTabOffset={24}
			markerLeftOffset={24}
		>
			{daySchedules.map(({ poiName, operatingDaySchedules }) => {
				const validHolidays = getValidDates(holidays[poiName]);
				const validFreeEntryDays = getValidDates(
					freeEntryDays[poiName],
				);

				return (
					<Tabs.Panel key={poiName} value={poiName}>
						<OhDwebTable
							operatingDaySchedules={operatingDaySchedules}
							isActiveSchedule
							lang={lang}
							timezone={timezone}
						/>
						<PoiOHAdditionalInfoBanner
							holidays={validHolidays ?? []}
							freeEntryDays={validFreeEntryDays ?? []}
						/>
					</Tabs.Panel>
				);
			})}
		</Tabs>
	);
};

export default ComboOhTableDweb;
