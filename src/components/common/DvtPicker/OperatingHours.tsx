import { getOperatingHoursString } from 'Utils/dateUtils';

import { strings } from 'Constants/strings';

import LP from '../localizedTags/localizedParagraph';

import { SingleTimeSlotContainer } from './styles';

interface IOperatingHours {
	startTime: string;
	endTime: string;
	singleVariant: boolean;
}

export const OperatingHours: React.FC<IOperatingHours> = (
	props: IOperatingHours,
) => {
	const { startTime, endTime, singleVariant } = props;

	return (
		<SingleTimeSlotContainer
			className={`${
				singleVariant ? 'single-variant' : ''
			} single-time-slot-operating-hrs`}
		>
			<LP className='only-available'>
				{strings.HOHO.HOP_ON_OFF_ANYTIME}
			</LP>
			<p className='time-slot'>
				{getOperatingHoursString({ startTime, endTime })}
			</p>
		</SingleTimeSlotContainer>
	);
};
