import dynamic from 'next/dynamic';

import { strings } from '@headout/aqua';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import { TOperatingDaySchedule } from 'Components/desktop/operatingHoursTable/type';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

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
};

const SingleOhTableMweb = ({
	poiName,
	closeCallback,
	daySchedules,
	lang,
	timezone,
}: TSingleOhTableProps) => {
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

			<OhMwebTable
				operatingDaySchedules={daySchedules}
				isActiveSchedule={true}
				lang={lang}
				timezone={timezone}
			/>
		</SingleMwebDrawerContainer>
	);
};

export default SingleOhTableMweb;
