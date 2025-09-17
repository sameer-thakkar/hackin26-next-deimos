import { useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import Conditional from 'Components/common/conditional';
import LinkCTA from 'Components/common/linkCTA';
import SeatmapSeatDetails from 'Components/common/seatmapSelectPage/seatDetails';
import SeatmapErrorMessage from 'Components/common/seatmapSelectPage/seatErrorMessage';
import type { seatmapSeatsContainerProps } from 'Components/common/seatmapSelectPage/seatsContainer/interface';
import {
	SeatsWrapper,
	SelectedSeatsHeading,
	SelectedSeatsWrapper,
} from 'Components/common/seatmapSelectPage/seatsContainer/styles';
import UndoSeatDeletion from 'Components/common/seatmapSelectPage/undoSeatDeletion';

import { trackEvent } from 'Utils/analytics';
import { getTotalPriceForAllSeats } from 'Utils/bookingUtils';
import { formatPrice } from 'Utils/gen';
import { getOrderedSeatSelection } from 'Utils/seatmapUtils';
import { getSeatMapExperimentBucket } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { ANALYTICS_FLOW_TYPE } from 'Constants/constants';
import { VFS_ENABLED_TOUR_IDS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import { SeatView } from '../seatView';

const SeatmapSeatsContainer = ({
	clearSelectedSeats,
	seatRemoved,
	invalidBookableFromSelectedSeats,
	currency,
	onSeatAdd,
	selectedSeats,
	id,
	collapsed = false,
	savedSeats = { current: [] },
}: seatmapSeatsContainerProps) => {
	const UNDO_SEAT_PPOPUP_DURATION = 4000;
	const UNDO_SEAT_CLASSNAME_ADDED_DURATION = 300;

	const setTimeoutRef = useRef<any>();

	const [undo, setUndo] = useState(false);
	const [clear, setCleared] = useState(false);
	const [seatViewOpen, setSeatViewOpen] = useState(false);
	const [seatViewDetails, setSeatViewDetails] = useState<{
		row: string;
		seat: string;
		section: string;
		idx: number;
	} | null>(null);
	const [undoSeat, setUndoSeat] = useState<undefined | number>();

	const errorSeat = Object.keys(invalidBookableFromSelectedSeats ?? {})?.[0];
	const { unvalidityReason } =
		invalidBookableFromSelectedSeats?.[errorSeat] ?? {};
	const showError = !undo && unvalidityReason;

	const router = useRouter();

	const hasVfs =
		useSelector(state => getSeatMapExperimentBucket(state)) ===
			'TREATMENT' &&
		VFS_ENABLED_TOUR_IDS.includes(String(router?.query?.id));

	const setSavedSeats = (seats?: any) => {
		if (!seats) return;
		if (setTimeoutRef.current) clearTimeout(setTimeoutRef.current);
		setTimeoutRef.current = setTimeout(() => {
			savedSeats.current = [];
			setUndo(false);
		}, UNDO_SEAT_PPOPUP_DURATION);
		savedSeats.current = Array.isArray(seats) ? seats : [seats];
		setUndo(true);
	};

	const undoSeatRemoval = () => {
		savedSeats.current.forEach((seat: any) => {
			const { seatCode, seatSection, description, price, discounted } =
				seat;
			trackEvent({
				eventName: ANALYTICS_EVENTS.UNDO_DELETION_CLICKED,
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]:
					ANALYTICS_FLOW_TYPE.HIFI_SEATMAP,
				[ANALYTICS_PROPERTIES.SEAT.NUMBER]: seatCode,
				[ANALYTICS_PROPERTIES.SEAT.SECTION]: seatSection,
				[ANALYTICS_PROPERTIES.SEAT.RESTRICTED]: !!description,
				[ANALYTICS_PROPERTIES.SEAT.RESTRICTION_REASON]: description,
				[ANALYTICS_PROPERTIES.SEAT.PRICE]: price,
				[ANALYTICS_PROPERTIES.SEAT.DISCOUNTED]: discounted,
			});
			onSeatAdd?.(seat.id);
		});
		if (savedSeats.current.length === 1) {
			setUndoSeat(savedSeats.current?.[0]?.id);
			setTimeout(() => {
				setUndoSeat(undefined);
			}, UNDO_SEAT_CLASSNAME_ADDED_DURATION);
		}
		savedSeats.current = [];
		setUndo(false);
		setCleared(false);
		if (setTimeoutRef.current) clearTimeout(setTimeoutRef.current);
	};

	const onClearSeats = () => {
		if (!selectedSeats || selectedSeats.length <= 0) return;
		setCleared(true);
		trackEvent({ eventName: ANALYTICS_EVENTS.CLEAR_ALL_CLICKED });
		const seatsClearingDelayTime =
			(selectedSeats?.length > 5 ? 5 : selectedSeats?.length) * 40;
		const delayTime = 200 + seatsClearingDelayTime;
		setTimeout(() => {
			clearSelectedSeats?.();
			setTimeout(() => {
				setCleared(false);
			}, 1);
		}, delayTime);
	};

	const onSeatRemoved = (seatId?: number | string) => {
		setSavedSeats(selectedSeats?.find(({ id }) => id === seatId));
		seatRemoved?.(seatId);
	};

	const getSeats = () => {
		const orderedSeatSelection = getOrderedSeatSelection(
			selectedSeats,
			invalidBookableFromSelectedSeats,
		);
		return orderedSeatSelection
			.map((seat: any, _index: any) => {
				const seatCopy = Object.assign({}, seat);
				seatCopy.priceWithCurrency = formatPrice(seat.price, currency);
				return seatCopy;
			})
			.map((seat: any, _index: any) => {
				const {
					id,
					seatSection,
					seatRow,
					seatNumber,
					color,
					description,
				} = seat;
				const { totalPrice, scratchPrice } = getTotalPriceForAllSeats(
					[seat],
					currency,
				);

				const onSeatDelete = (identity: any) => {
					onSeatRemoved(identity);
				};
				return (
					<SeatmapSeatDetails
						key={`${id}animation`}
						id={id}
						seat={seatNumber}
						seatDetails={seat}
						section={seatSection}
						row={seatRow}
						isUndoSeat={undoSeat === id}
						color={color}
						isInvalid={
							invalidBookableFromSelectedSeats &&
							invalidBookableFromSelectedSeats?.[id]
						}
						cleared={clear}
						originalPrice={scratchPrice}
						description={description}
						priceWithCurrency={totalPrice}
						idx={clear ? _index : 0}
						onCloseClick={
							orderedSeatSelection?.length === 1
								? onClearSeats
								: onSeatDelete
						}
						index={_index}
						onSeatViewClick={seatDetails => {
							setSeatViewDetails({
								...seatDetails,
								idx: _index,
							});
							trackEvent({
								eventName: 'Select Page Drawer Open',
								drawerType: 'View from seats',
							});
							setSeatViewOpen(true);
						}}
					/>
				);
			});
	};
	return (
		<>
			<Conditional if={selectedSeats?.length && hasVfs}>
				<SeatView
					seatViewDetails={seatViewDetails}
					open={seatViewOpen}
					setOpen={setSeatViewOpen}
					selectedSeats={selectedSeats ?? []}
					totalSeats={selectedSeats?.length ?? 0}
				/>
			</Conditional>

			<SelectedSeatsWrapper collapsed={collapsed}>
				<SelectedSeatsHeading>
					<div className='seat-count'>
						{strings.formatString(
							selectedSeats && selectedSeats.length > 1
								? strings.LTT.SEATS_SELECTED.PLURAL
								: strings.LTT.SEATS_SELECTED.SINGLE,
							// @ts-ignore-next-line. To be fixed by the code owner
							selectedSeats?.length,
						)}
					</div>
					<div className='clear-all'>
						<LinkCTA
							linkType='destructive'
							as='button'
							text={strings.LTT.CLEAR_ALL}
							underline={false}
							size='regular'
							heavy
							onClick={onClearSeats}
						/>
					</div>
				</SelectedSeatsHeading>
				<SeatsWrapper>
					<div className='separator-gradient' />
					{getSeats()}
				</SeatsWrapper>
				<Conditional if={undo}>
					<UndoSeatDeletion onClick={undoSeatRemoval} />
				</Conditional>
				<Conditional if={showError}>
					<SeatmapErrorMessage />
				</Conditional>
			</SelectedSeatsWrapper>
		</>
	);
};

export default SeatmapSeatsContainer;
