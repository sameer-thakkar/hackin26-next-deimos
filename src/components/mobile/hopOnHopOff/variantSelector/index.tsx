import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { Text } from '@headout/eevee';
import { css, cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { FilterList } from 'Components/common/filterSelector/filterList';
import { RnplBanner } from 'Components/common/reserveNowPayLater/rnplBanner';
import { getTimeInvMap } from 'Components/desktop/timeListDropdown';
import { InfoSection } from 'Components/mobile/experimentalSelectScreen/infoSection';

import { useDvtPicker } from 'Hooks/useDvtPicker';
import usePriorityFilter from 'Hooks/usePriorityFilter';
import { getPropertyTypeToPropertyValueMap } from 'Utils/additionaPropertyUtils';
import { getFilterSectionTitle } from 'Utils/bookingFlowUtils';
import {
	getBookPageInstructions,
	hasMultipleAvailableVariants,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
} from 'Utils/productUtils';
import {
	getBooking,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getSelectedDate,
} from 'Utils/stateUtils';

import {
	setBookingFilterValue,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { BOOKING_FLOW_STAGE, BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import ExperimentalDateStrip from './dateStrip';
import { HorizontalVariantListMobile } from './horizontalVariantListMobile';

const HopOnHopMobileVariantSelector = () => {
	const dispatch = useDispatch();
	const router = useRouter();
	const { id } = router.query as { id: string };
	const {
		variantList: sortedVariantList,
		selectedTourId,
		timeSlots,
		resetTime,
		resetVariant,
		selectedTime,
	} = useDvtPicker();

	const {
		product,
		pricing,
		booking: { filterValue } = {},
		isPriceFetchInProgress,
	} = useSelector((state: any) => {
		const product = getProduct(state, id);
		const pricing = getPricing(state, id);
		const booking = getBooking(state, id);
		const selectedDate = getSelectedDate(state, id);
		const { sortedInventoryDates } = pricing ?? {};
		const isPriceFetchInProgress =
			getPriceFetchingStatus(state, id) &&
			!sortedInventoryDates?.includes(selectedDate);
		return {
			product,
			pricing,
			booking,
			isPriceFetchInProgress,
		};
	});

	const subStage = router?.asPath
		?.split(`/${BOOKING_FLOW_STAGE.SELECT}/`)?.[1]
		?.split('?')
		.filter(e => e !== '/')[0];

	const { priorityFilterType, skipFilterSelection } = usePriorityFilter({
		id,
	});

	const numberOfFilters =
		(priorityFilterType &&
			getPropertyTypeToPropertyValueMap(product)?.[priorityFilterType]
				?.length) ||
		0;

	const changeBookingFilterValue = ({ id, filterValue }: any) => {
		dispatch(setBookingFilterValue({ id, filterValue }));
	};

	const bookPageInstructions = getBookPageInstructions(product);

	const onDateChange = (selectedDate: string) => {
		const inventorySlots = getTimeInvMap(
			product,
			pricing,
			selectedDate,
			selectedTourId,
		);
		const isSingleVariant = !hasMultipleAvailableVariants(product);

		const selectedTimeExists = inventorySlots?.some(
			(slot: any) => slot.startTime === selectedTime,
		);

		if (!selectedTimeExists) {
			resetTime(Number(selectedTourId));
		}

		if (!isSingleVariant) {
			dispatch(
				setBookingTourId({
					id,
					tourId: null,
				}),
			);
			dispatch(
				setBookingVariantId({
					id,
					variantId: null,
				}),
			);
		}

		if (sortedVariantList?.length > 1) {
			resetVariant(selectedDate);
			const variantsElement = document.querySelector(
				'#mweb-variant-selector .variants',
			);
			if (variantsElement) {
				variantsElement.scrollTo({ left: 0, behavior: 'smooth' });
			}
		}
	};

	const isSingleTime = timeSlots?.length === 1;

	const filterSelectionTitle = getFilterSectionTitle({
		product,
		priorityFilterType: priorityFilterType as string,
	});

	const showFilterSelector =
		(isFilterPropertiesFlow(product) || isGuidedTourFlow(product)) &&
		!skipFilterSelection;

	return (
		<>
			<ExperimentalDateStrip id={id} onDateChange={onDateChange} />
			<RnplBanner isNewSelectPage />
			<div
				data-tab-name={strings.HOHO.CONTENT_TABS.Selections}
				id='Options'
				className={cx(
					'tab-detail-section',
					css({
						display: 'flex',
						flexDirection: 'column',
						gap: 'space.32',
						marginTop: 'space.32',
						marginBottom: 'space.32',
					}),
				)}
			>
				<Conditional if={!skipFilterSelection}>
					<div
						id='mobile-filter-selector'
						className={css({
							margin: '0 1rem',
						})}
					>
						<Conditional if={filterSelectionTitle}>
							<Text
								textStyle='heading.small'
								className={css({
									marginBottom: 'space.16',
								})}
							>
								{filterSelectionTitle}
							</Text>
						</Conditional>
						<FilterList
							id={id}
							showLoading={isPriceFetchInProgress}
							onClosestAvailableClick={() => {}}
							clearBookingObjectOnLangChange={
								subStage === '' ||
								subStage === BOOKING_FLOW_SUBSTAGE.VARIANT
							}
							selectByDefault={
								Boolean(filterValue) || numberOfFilters === 1
							}
							onTourClick={async (filter?: string | null) => {
								await changeBookingFilterValue({
									id,
									filterValue: filter,
								});
							}}
						/>
					</div>
				</Conditional>
				<Conditional
					if={showFilterSelector ? Boolean(filterValue) : true}
				>
					<HorizontalVariantListMobile
						isSingleTime={isSingleTime}
						filterSelected={filterValue}
						filterType={priorityFilterType as string}
						variantList={sortedVariantList}
					/>
				</Conditional>
			</div>
			<InfoSection bookPageInstructions={bookPageInstructions} />
		</>
	);
};

export default HopOnHopMobileVariantSelector;
