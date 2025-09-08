import { forwardRef } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { getOperatingHoursString } from 'Utils/dateUtils';
import { getSelectPageExperimentFlow } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import LP from '../localizedTags/localizedParagraph';

import { SingleTimeSlotContainer } from './styles';

interface IOperatingHours {
	startTime: string;
	endTime: string;
	singleVariant: boolean;
}

export const OperatingHours = forwardRef<HTMLDivElement, IOperatingHours>(
	(props: IOperatingHours, ref) => {
		const router = useRouter();
		const { id } = router.query;
		const { startTime, endTime, singleVariant } = props;
		const isSelectPageExperimentalFlow = useSelector(state =>
			getSelectPageExperimentFlow(state, id),
		);

		return (
			<SingleTimeSlotContainer
				ref={ref}
				className={`${
					singleVariant ? 'single-variant' : ''
				} single-time-slot-operating-hrs`}
				id='single-time-slot-container'
				$isSelectPageExperimentalFlow={
					isSelectPageExperimentalFlow?.desktop
				}
			>
				<LP className='only-available'>{strings.VPTLI_ENTER_INFO}</LP>
				<p className='time-slot'>
					{getOperatingHoursString({ startTime, endTime })}
				</p>
			</SingleTimeSlotContainer>
		);
	},
);

OperatingHours.displayName = 'OperatingHours';
