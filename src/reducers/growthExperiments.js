import { ActionTypes } from 'Actions/actions';

export const growthExperimentsStore = (
	state = { showCopyDiscountBanner: false },
	{ type, show },
) => {
	switch (type) {
		case ActionTypes.SET_SHOW_COPY_DISCOUNT_BANNER: {
			return {
				...state,
				showCopyDiscountBanner: show,
			};
		}
		default:
			return state;
	}
};

export const setShowCopyDiscountBanner = showBanner => ({
	show: showBanner,
	type: ActionTypes.SET_SHOW_COPY_DISCOUNT_BANNER,
});

export const getIsCopyDiscountBannerShown = state =>
	state.growthExperimentsStore?.showCopyDiscountBanner;
