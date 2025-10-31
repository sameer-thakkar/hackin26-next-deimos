import { memo, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

import { HourGlass } from 'Assets/svg/selectScreen';

import { getHumanReadableTime } from 'Utils/dateUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import {
	INVENTORY_DURATION_TYPE,
	INVENTORY_START_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import Conditional from '../conditional';
import LP from '../localizedTags/localizedParagraph';

import { OperatingHours } from './OperatingHours';
import { SingleTimeSlotContainer } from './styles';

interface ISingleTimeSlotAvailable {
	startTime: string;
	endTime: string;
	selectedInventoryType?: string;
	duration?: string;
	singleVariant?: boolean;
	isSelectPageExperimentalFlow?: boolean;
	selectedTourId?: number;
}

const SingleTimeSlotAvailable: React.FC<ISingleTimeSlotAvailable> = memo(
	(props: ISingleTimeSlotAvailable) => {
		const {
			startTime,
			endTime,
			selectedInventoryType,
			duration,
			singleVariant,
			isSelectPageExperimentalFlow,
			selectedTourId,
		} = props;

		const { lang } = useSelector(state => ({
			lang: getCurrentLanguageCode(state),
		}));

		const timerItemRef = useRef<HTMLDivElement>(null);

		useEffect(() => {
			if (timerItemRef.current && isSelectPageExperimentalFlow) {
				timerItemRef.current.scrollIntoView({
					behavior: 'smooth',
					block: 'center',
				});
			}
		}, [selectedTourId]);

		const durationText = duration
			? strings.formatString(strings.VPVD_FIXED, duration)
			: null;

		const isFlexibleStart = selectedInventoryType?.startsWith(
			INVENTORY_START_TYPE.FLEXIBLE_START,
		);

		if (isFlexibleStart) {
			return (
				<OperatingHours
					startTime={startTime}
					endTime={endTime}
					singleVariant={Boolean(singleVariant)}
					ref={timerItemRef}
				/>
			);
		}

		return (
			<SingleTimeSlotContainer
				id='single-time-slot-container'
				className={`${
					singleVariant ? 'single-variant' : ''
				} single-time-slot-cntr`}
				$isSelectPageExperimentalFlow={isSelectPageExperimentalFlow}
				ref={timerItemRef}
			>
				<LP className='only-available'>
					{strings.AVAILABLE_ONLY_ON_TIME}
				</LP>
				<p className='time-slot'>
					{getHumanReadableTime(startTime, lang)}
				</p>

				<Conditional
					if={
						durationText &&
						selectedInventoryType?.endsWith(
							INVENTORY_DURATION_TYPE.FIXED_DURATION,
						)
					}
				>
					<div className='hours'>
						<HourGlass className='min-clock' />

						<LP>{durationText}</LP>
					</div>
				</Conditional>
			</SingleTimeSlotContainer>
		);
	},
);

SingleTimeSlotAvailable.displayName = 'SingleTimeSlotAvailable';

export { SingleTimeSlotAvailable };
