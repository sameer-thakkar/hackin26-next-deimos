import type { ReactNode } from 'react';
import { createContext, useContext, useReducer, useRef } from 'react';
import type { Booking, UserField } from 'src/types/booking';
import type { Pricing } from 'src/types/pricing';

import type { TPickupLocation } from 'Components/common/pickupFieldCheckout/types';

interface State {
	showPickupSlide: boolean;
	hideMap: boolean;
	selectedLocation: TPickupLocation | null;
	confirmedLocation: TPickupLocation | null;
	pickupLocationField: UserField;
	isCombo: boolean;
	booking: Booking;
	pricing: Pricing;
	showPredictions: boolean;
	isInitialModalOpen: boolean;
	searchQuery: string;
}

const initialState: State = {
	showPickupSlide: false,
	hideMap: false,
	selectedLocation: null,
	confirmedLocation: null,
	pickupLocationField: {} as UserField,
	isCombo: false,
	booking: {} as Booking,
	pricing: {} as Pricing,
	showPredictions: true,
	isInitialModalOpen: true,
	searchQuery: '',
};

enum ActionType {
	OPEN_PICKUP = 'OPEN_PICKUP',
	CLOSE_PICKUP = 'CLOSE_PICKUP',
	SET_SELECTED_LOCATION = 'SET_SELECTED_LOCATION',
	SET_CONFIRMED_LOCATION = 'SET_CONFIRMED_LOCATION',
	SET_HIDE_MAP = 'SET_HIDE_MAP',
	SET_PICKUP_LOCATION_FIELD = 'SET_PICKUP_LOCATION_FIELD',
	SET_IS_COMBO = 'SET_IS_COMBO',
	SET_BOOKING = 'SET_BOOKING',
	SET_PRICING = 'SET_PRICING',
	SET_SHOW_PREDICTIONS = 'SET_SHOW_PREDICTIONS',
	SET_INITIAL_MODAL_OPEN = 'SET_INITIAL_MODAL_OPEN',
	SET_SEARCH_QUERY = 'SET_SEARCH_QUERY',
}

type Action =
	| { type: ActionType.OPEN_PICKUP }
	| { type: ActionType.CLOSE_PICKUP }
	| {
			type: ActionType.SET_SELECTED_LOCATION;
			payload: TPickupLocation | null;
	  }
	| {
			type: ActionType.SET_CONFIRMED_LOCATION;
			payload: TPickupLocation | null;
	  }
	| { type: ActionType.SET_HIDE_MAP; payload: boolean }
	| { type: ActionType.SET_PICKUP_LOCATION_FIELD; payload: UserField }
	| { type: ActionType.SET_IS_COMBO; payload: boolean }
	| { type: ActionType.SET_BOOKING; payload: Booking }
	| { type: ActionType.SET_PRICING; payload: Pricing }
	| { type: ActionType.SET_SHOW_PREDICTIONS; payload: boolean }
	| { type: ActionType.SET_INITIAL_MODAL_OPEN; payload: boolean }
	| { type: ActionType.SET_SEARCH_QUERY; payload: string };

const reducer = (state: State, action: Action): State => {
	switch (action.type) {
		case ActionType.OPEN_PICKUP:
			return {
				...state,
				showPickupSlide: true,
				isInitialModalOpen: true,
			};
		case ActionType.CLOSE_PICKUP:
			return {
				...state,
				showPickupSlide: false,
			};
		case ActionType.SET_SELECTED_LOCATION:
			return { ...state, selectedLocation: action.payload };
		case ActionType.SET_CONFIRMED_LOCATION:
			return { ...state, confirmedLocation: action.payload };
		case ActionType.SET_HIDE_MAP:
			return { ...state, hideMap: action.payload };
		case ActionType.SET_PICKUP_LOCATION_FIELD:
			return { ...state, pickupLocationField: action.payload };
		case ActionType.SET_IS_COMBO:
			return { ...state, isCombo: action.payload };
		case ActionType.SET_BOOKING:
			return { ...state, booking: action.payload };
		case ActionType.SET_PRICING:
			return { ...state, pricing: action.payload };
		case ActionType.SET_SHOW_PREDICTIONS:
			return { ...state, showPredictions: action.payload };
		case ActionType.SET_INITIAL_MODAL_OPEN:
			return { ...state, isInitialModalOpen: action.payload };
		case ActionType.SET_SEARCH_QUERY:
			return { ...state, searchQuery: action.payload };
		default:
			return state;
	}
};

interface PickupContextProps extends State {
	setShowPickupSlide: (show: boolean) => void;
	setSelectedLocation: (location: TPickupLocation | null) => void;
	setConfirmedLocation: (location: TPickupLocation | null) => void;
	setPickupLocationField: (field: UserField) => void;
	setHideMap: (hide: boolean) => void;
	setIsCombo: (isCombo: boolean) => void;
	setBooking: (booking: Booking) => void;
	setPricing: (pricing: Pricing) => void;
	setShowPredictions: (show: boolean) => void;
	setIsInitialModalOpen: (isInitial: boolean) => void;
	setSearchQuery: (query: string) => void;
	searchInputRef: React.RefObject<HTMLInputElement>;
}

const PickupContext = createContext<PickupContextProps>({} as any);

export const PickupContextProvider = ({
	children,
}: {
	children: ReactNode;
}) => {
	const [state, dispatch] = useReducer(reducer, initialState);
	const searchInputRef = useRef<HTMLInputElement | null>(null);

	const setShowPickupSlide = (show: boolean) =>
		dispatch({
			type: show ? ActionType.OPEN_PICKUP : ActionType.CLOSE_PICKUP,
		});
	const setSelectedLocation = (loc: TPickupLocation | null) =>
		dispatch({ type: ActionType.SET_SELECTED_LOCATION, payload: loc });
	const setConfirmedLocation = (loc: TPickupLocation | null) =>
		dispatch({ type: ActionType.SET_CONFIRMED_LOCATION, payload: loc });
	const setHideMap = (hide: boolean) =>
		dispatch({ type: ActionType.SET_HIDE_MAP, payload: hide });
	const setPickupLocationField = (field: UserField) =>
		dispatch({
			type: ActionType.SET_PICKUP_LOCATION_FIELD,
			payload: field,
		});
	const setIsCombo = (isCombo: boolean) =>
		dispatch({ type: ActionType.SET_IS_COMBO, payload: isCombo });
	const setBooking = (booking: Booking) =>
		dispatch({ type: ActionType.SET_BOOKING, payload: booking });
	const setPricing = (pricing: Pricing) =>
		dispatch({ type: ActionType.SET_PRICING, payload: pricing });
	const setShowPredictions = (show: boolean) =>
		dispatch({ type: ActionType.SET_SHOW_PREDICTIONS, payload: show });
	const setIsInitialModalOpen = (isInitial: boolean) =>
		dispatch({
			type: ActionType.SET_INITIAL_MODAL_OPEN,
			payload: isInitial,
		});
	const setSearchQuery = (query: string) =>
		dispatch({ type: ActionType.SET_SEARCH_QUERY, payload: query });

	return (
		<PickupContext.Provider
			value={{
				...state,
				setShowPickupSlide,
				setSelectedLocation,
				setConfirmedLocation,
				setPickupLocationField,
				setHideMap,
				setIsCombo,
				setBooking,
				setPricing,
				setShowPredictions,
				setIsInitialModalOpen,
				setSearchQuery,
				searchInputRef,
			}}
		>
			{children}
		</PickupContext.Provider>
	);
};

export const usePickupContext = () => useContext(PickupContext);
