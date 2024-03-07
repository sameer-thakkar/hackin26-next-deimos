import { useState } from 'react';
import classNames from 'classnames';

import { strings } from '@headout/aqua';

import type { TComboDaySchedule } from 'Components/common/descriptors/interface';
import { ComboMwebDrawerContainer } from 'Components/common/descriptors/style';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import OhMwebTable from 'Components/mobile/operatingHoursTable/table';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { truncateWithEllipsis } from 'Utils/gen';

type TComboOhTableMwebProps = {
	daySchedules: TComboDaySchedule[];
	closeCallback: () => void;
	lang: string;
	timezone: string;
};

const ComboOhTableMweb = ({
	daySchedules,
	closeCallback,
	lang,
	timezone,
}: TComboOhTableMwebProps) => {
	const [currentOh, setCurrentOh] = useState<TComboDaySchedule>(
		daySchedules[0],
	);

	return (
		<ComboMwebDrawerContainer>
			<div className='drawer-header'>
				<div>
					<LSpan className='block oh-name'>
						{strings.OPERATING_HOURS}
					</LSpan>
				</div>

				<button className='close-btn' onClick={closeCallback}>
					<CloseIcon className='close-icon' />
				</button>
			</div>

			<div className='drawer-tabs'>
				{daySchedules.map(({ poiName }, index) => (
					<button
						key={index}
						className={classNames({
							'drawer-tab-item': true,
							selected: poiName === currentOh.poiName,
						})}
						onClick={() => setCurrentOh(daySchedules[index])}
					>
						{truncateWithEllipsis({
							text: poiName,
							limit: 20,
						})}
					</button>
				))}
			</div>

			<OhMwebTable
				operatingDaySchedules={currentOh.operatingDaySchedules}
				isActiveSchedule
				lang={lang}
				timezone={timezone}
			/>
		</ComboMwebDrawerContainer>
	);
};

export default ComboOhTableMweb;
