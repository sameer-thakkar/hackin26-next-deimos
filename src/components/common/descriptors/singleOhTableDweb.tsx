import { strings } from '@headout/aqua';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import OhDwebTable from 'Components/desktop/operatingHoursTable/table';
import { TOperatingDaySchedule } from 'Components/desktop/operatingHoursTable/type';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

type TSingleOhTableDweb = {
	poiName: string;
	closeCallback: () => void;
	daySchedules: TOperatingDaySchedule[];
	lang: string;
	timezone: string;
};

const SingleOhTableDweb = ({
	poiName,
	closeCallback,
	daySchedules,
	lang,
	timezone,
}: TSingleOhTableDweb) => {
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
		</div>
	);
};

export default SingleOhTableDweb;
