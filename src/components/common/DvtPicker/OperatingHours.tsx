import { useEffect, useRef } from 'react';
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

export const OperatingHours: React.FC<IOperatingHours> = (
	props: IOperatingHours,
) => {
	const router = useRouter();
	const { id } = router.query;
	const { startTime, endTime, singleVariant } = props;
	const isSelectPageExperimentalFlow = useSelector(state =>
		getSelectPageExperimentFlow(state, id),
	);

	const timerItemRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (timerItemRef.current && isSelectPageExperimentalFlow?.desktop) {
			timerItemRef.current.scrollIntoView({
				behavior: 'smooth',
				block: 'center',
			});
		}
	}, []);

	return (
		<SingleTimeSlotContainer
			ref={timerItemRef}
			className={`${
				singleVariant ? 'single-variant' : ''
			} single-time-slot-operating-hrs`}
			id='single-time-slot-container'
			$isSelectPageExperimentalFlow={
				isSelectPageExperimentalFlow?.desktop
			}
		>
			<LP className='only-available'>
				{isSelectPageExperimentalFlow?.desktop
					? strings.VPTLI_ENTER_INFO
					: strings.HOHO.HOP_ON_OFF_ANYTIME}
			</LP>
			<p className='time-slot'>
				{getOperatingHoursString({ startTime, endTime })}
			</p>
		</SingleTimeSlotContainer>
	);
};
