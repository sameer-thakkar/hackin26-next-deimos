import { useState } from 'react';
import classNames from 'classnames';

import { strings } from '@headout/aqua';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import OhDwebTable from 'Components/desktop/operatingHoursTable/table';
import type { TOperatingDaySchedule } from 'Components/desktop/operatingHoursTable/type';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

type TPoiDaySchedule = {
	poiName: string;
	operatingDaySchedules: TOperatingDaySchedule[];
};

type TComboOhTableDwebProps = {
	daySchedules: TPoiDaySchedule[];
	closeCallback: () => void;
	lang: string;
	timezone: string;
};

const ComboOhTableDweb = ({
	daySchedules,
	closeCallback,
	lang,
	timezone,
}: TComboOhTableDwebProps) => {
	const [currentOh, setCurrentOh] = useState<TPoiDaySchedule>(
		daySchedules[0],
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
						onClick={() => setCurrentOh(daySchedules[index])}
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
		</div>
	);
};

export default ComboOhTableDweb;
