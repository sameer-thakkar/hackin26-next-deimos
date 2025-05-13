import { useDispatch, useSelector } from 'react-redux';

import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import SingleTypePaxSelector from 'Components/common/singleTypePaxSelector';

import { BottomsheetBack } from 'Assets/svg/bottomsheetBack';

import { routeToBookingFlow } from 'Utils/bookingFlowUtils';
import { getHumanReadableDate, getHumanReadableTime } from 'Utils/dateUtils';
import {
	getBooking,
	getCurrentLanguageCode,
	getProduct,
} from 'Utils/stateUtils';

import { setBookingPeople } from 'Actions/booking';

import { BROADWAY_SECTION_STATES } from 'Constants/constants';
import { strings } from 'Constants/strings';

const paxContainerStyles = css({
	zIndex: '30000',
	width: '100vw',
	bg: 'semantic.background.white',
	borderRadius: '20px 20px 0 0',
});

const paxContentWrapperStyles = css({
	padding: '1rem 1rem 2rem',
	'& .contentHeading': {
		textStyle: 'Semantics/Heading/Small',
		marginBottom: '1rem',
	},
});

const paxSheetHeaderStyles = css({
	display: 'flex',
	gap: '16px',
	padding: '1rem',
	borderBottom: '1px solid #e2e2e2',
	'& .content': {
		display: 'flex',
		flexDirection: 'column',
		gap: '4px',
	},
	'& .heading': {
		textStyle: 'Semantics/Subheading/Large',
		color: 'semantic.text.grey.2',
	},
});

const subheadingWrapperStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: '6px',
	'& .subHeading': {
		textStyle: 'Semantics/UI/Label/Regular',
		color: 'semantic.text.grey.3',
	},
});

const delimiterStyles = css({
	width: '3px',
	height: '3px',
	borderRadius: '50%',
	marginTop: '4px',
	backgroundColor: 'semantic.text.grey.3',
});

type IBroadwayPaxSelectionProps = {
	id: string;
	pricing: any;
	booking: any;
	setSelectionStage: (stage: typeof BROADWAY_SECTION_STATES.TIME) => void;
	handleClosePopup: () => void;
	routeToSelectScreen?: boolean;
};

export const BroadwayPaxSelection = ({
	id,
	pricing,
	booking,
	setSelectionStage,
	handleClosePopup,
	routeToSelectScreen,
}: IBroadwayPaxSelectionProps) => {
	const dispatch = useDispatch();

	const lang = useSelector((state: any) => getCurrentLanguageCode(state));
	const { selectedDate, selectedTime } = useSelector((state: any) =>
		getBooking(state, id),
	);
	const product = useSelector((state: any) => getProduct(state, id));

	const onPeopleChange = ({ id, pricing, people }: any) => {
		dispatch(setBookingPeople({ id, pricing, people }));
		if (routeToSelectScreen) {
			routeToBookingFlow(
				id,
				booking,
				{
					lang: lang,
				},
				false,
				product,
			);
		}

		handleClosePopup();
	};

	return (
		<div className={paxContainerStyles}>
			<div className={paxSheetHeaderStyles}>
				<div
					onClick={() => {
						dispatch(
							setBookingPeople({
								id,
								pricing,
								people: { selectionMap: null, groupSize: null },
							}),
						);
						setSelectionStage?.(BROADWAY_SECTION_STATES.TIME);
					}}
					className='icon'
				>
					<BottomsheetBack />
				</div>
				<div className='content'>
					<div className='heading' data-qa-marker='tour-heading'>
						{product?.name}
					</div>
					<div className={subheadingWrapperStyles}>
						<div
							className='subHeading'
							data-qa-marker='date-header'
						>
							{getHumanReadableDate(selectedDate)}
						</div>
						<div className={delimiterStyles} />
						<div
							className='subHeading'
							data-qa-marker='time-header'
						>
							{getHumanReadableTime(selectedTime)}
						</div>
					</div>
				</div>
			</div>
			<div className={paxContentWrapperStyles}>
				<div
					className='contentHeading'
					data-qa-marker='calendar-pax-selector-header'
				>
					{strings.CP_SELECT_NUMBER_OF_TIX}
				</div>
				<Conditional if={pricing}>
					<SingleTypePaxSelector
						id={id}
						isInCalendar={true}
						pricing={pricing}
						booking={booking}
						onPeopleChange={onPeopleChange}
						maxPax={6}
						broadwayClick={null}
						isDesktop={false}
					/>
				</Conditional>
			</div>
		</div>
	);
};
