import type { ReactElement } from 'react';
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import Conditional from 'Components/common/conditional';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import {
	getBookingFlowRoute,
	getBookingFlowUrl,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { getCustomerCount } from 'Utils/bookingUtils';
import { getBooking } from 'Utils/crossSell/stateSelectors';
import {
	getCurrentLanguageCode,
	getGroupSize,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getSanitizedPaxQuery } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setBookingPeople, setBookingTime } from 'Actions/booking';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	MWEB_DRAWER_TYPES,
} from 'Constants/constants';

const BottomBar = dynamic(
	() =>
		import('Components/mobile/experimentalSelectScreen/variants/bottombar'),
);

type BOOKING_STAGE_TYPE = 'PAX_SELECTION' | 'TIME_SELECTION';

type ProductContextType = {
	bookingStage: BOOKING_STAGE_TYPE;
	changeBookingState: (stage: any) => void;
	tgid: string;
	showCalendar: boolean;
	toggleCalendar: (state: boolean) => void;
	isDefaultTime: boolean;
	setDefaultTime: (state: boolean) => void;
	isPriceFetchInProgress: boolean;
	isSelectPage: boolean;
	cardsLoading: boolean;
	setCardsLoading: (state: boolean) => void;
	clearBookingSelection: any;
	isInfoOpen: boolean;
	toggleInfo: (state: boolean) => void;
};

const VariantCardContext = createContext({} as ProductContextType);

interface IVariantCardProvider {
	children: ReactElement;
	tourGroupId?: number | null;
	isCrossSell?: boolean;
}

const VariantCardProvider: React.FC<IVariantCardProvider> = ({
	children,
	tourGroupId = null,
	isCrossSell = false,
}) => {
	const router = useRouter();
	const id = tourGroupId ?? router?.query?.id;
	const {
		query: { slug },
	} = router;

	const [showCalendar, setShowCalendar] = useState(false);
	const [isDefaultTime, setDefaultTime] = useState(false);
	const [cardsLoading, setCardsLoading] = useState(true);
	const [isInfoOpen, toggleInfo] = useState(false);

	useEffect(() => {
		if (cardsLoading) {
			const timeout = setTimeout(() => {
				setCardsLoading(false);
			}, 300);

			return () => timeout && clearTimeout(timeout);
		}
	}, [cardsLoading]);

	const changeBookingState = useCallback(
		async (stage: BOOKING_STAGE_TYPE | null) => {
			let newQuery: { [key: string]: any } = { ...router.query };

			if (stage) {
				newQuery.selectionStage = stage;
			} else {
				if (router.query.selectionStage) {
					delete newQuery.selectionStage;
					return router.back();
				}
			}

			const method =
				router.query.selectionStage === undefined ? 'push' : 'replace';

			await router[method](
				{
					pathname: router.pathname,
					query: newQuery,
				},
				undefined,
				{ shallow: true },
			);
		},
		[router],
	);

	const toggleCalendar = (state: boolean) => setShowCalendar(state);

	const bookingDetails = useAppSelector(state =>
		getBooking(state, id as string, isCrossSell),
	);
	const product = useAppSelector(state => getProduct(state, id));
	const pricing = useAppSelector(state => getPricing(state, id));
	const lang = useAppSelector(state => getCurrentLanguageCode(state));
	const intl = useIntlAdapter();
	const groupSize = useAppSelector(state => getGroupSize(state, id));
	const isPriceFetchInProgress = useAppSelector(state =>
		getPriceFetchingStatus(state, id),
	);

	const {
		selectedDate,
		selectedTourId,
		selectedTime,
		selectedVariantId,
		selectionMap,
		instantCheckout,
	} = bookingDetails;

	const getNextRoute = useCallback(
		(nextStage: string) =>
			getBookingFlowRoute({
				lang,
				stage: nextStage,
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
				variantId: selectedVariantId,
				pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
				couponCode: null,
			}),
		[
			lang,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			selectionMap,
			groupSize,
		],
	);

	const getNextUrl = useCallback(
		(nextStage: string) =>
			getBookingFlowUrl({
				id,
				lang,
				stage: nextStage,
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
				variantId: selectedVariantId,
				pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
				couponCode: null,
			}),
		[
			id,
			lang,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			selectionMap,
			groupSize,
		],
	);

	const checkoutRoute = getNextRoute(BOOKING_FLOW_STAGE.CHECKOUT);
	const checkoutUrl = getNextUrl(BOOKING_FLOW_STAGE.CHECKOUT);
	const comboUpsellRoute = getNextRoute(BOOKING_FLOW_STAGE.COMBO_UPSELL);
	const comboUpsellUrl = getNextUrl(BOOKING_FLOW_STAGE.COMBO_UPSELL);

	const isOpenDated = useMemo(() => isTourGroupOpenDated(product), [product]);

	let paxError = '';
	if (getCustomerCount({ selectionMap, groupSize }) < 1) {
		paxError = intl.getMessage<string>('CP_VALIDATION_TEXT.SINGULAR');
	}

	const dispatch = useAppDispatch();

	const clearBookingSelection = useCallback(() => {
		dispatch(
			setBookingTime({
				id: id as any,
				time: null,
				defaultSelection: false,
			}),
		);
		dispatch(
			setBookingPeople({
				id: id,
				pricing: pricing,
				people: {
					selectionMap: null,
					groupSize: null,
					defaultSelection: true,
				},
			}),
		);
	}, [dispatch, id, pricing]);

	useEffect(() => {
		setCardsLoading(true);
	}, [selectedDate]);

	return (
		<VariantCardContext.Provider
			value={{
				bookingStage: router?.query?.selectionStage as any,
				changeBookingState,
				tgid: id as string,
				showCalendar,
				toggleCalendar,
				isDefaultTime,
				setDefaultTime,
				isPriceFetchInProgress,
				isSelectPage:
					slug?.includes(BOOKING_FLOW_STAGE.SELECT) || false,
				cardsLoading,
				setCardsLoading,
				clearBookingSelection,
				isInfoOpen,
				toggleInfo,
			}}
		>
			{children}
			<Conditional if={selectedTourId && !isCrossSell}>
				<BottomBar
					id={id}
					show={!!selectedTourId}
					nextRoute={checkoutRoute}
					nextUrl={checkoutUrl}
					replaceUrl={true}
					instantCheckout={instantCheckout}
					error={paxError}
					drawerType={MWEB_DRAWER_TYPES.PAX_DRAWER}
					deactivateNextButton={
						getCustomerCount({ selectionMap, groupSize }) < 1
					}
					isDefaultTime={isDefaultTime}
					isNewVariantCard={true}
					isOpenDated={isOpenDated}
					selectSubStage={BOOKING_FLOW_SUBSTAGE.PAX}
					comboUpsellRoute={comboUpsellRoute}
					comboUpsellUrl={comboUpsellUrl}
					tourId={selectedTourId}
					isPaxStage
				/>
			</Conditional>
		</VariantCardContext.Provider>
	);
};

export const useVariantCard = () => useContext(VariantCardContext);
