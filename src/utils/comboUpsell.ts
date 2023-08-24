import { MComboUpsell } from 'Components/mobile/comboUpsell/interfaces';

import { COMBO_UPSELL_TGID_TID_MAP, PROFILE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

export const getHighestAvailableDiscount = (
	recommendations: MComboUpsell.TComboUpsellRecommendations,
) => {
	if (!recommendations) {
		return null;
	}

	return Number(
		Math.max(
			...recommendations.map(
				recommendationData =>
					recommendationData?.comboDetails?.comboDiscount,
			),
		),
	);
};

export const getCityName = (
	recommendations: MComboUpsell.TComboUpsellRecommendations,
) => {
	if (!recommendations) {
		return null;
	}

	const cityCode =
		recommendations[0]?.amtourGroupCard?.cityCode?.toLowerCase();

	//only capitalising the first letter
	return cityCode.charAt(0).toUpperCase() + cityCode.slice(1);
};

export const getEditedPaxString = (
	selectionState: any,
	priceProfile: any,
	tourSelectionMap: { [key: string]: any },
) => {
	if (!priceProfile) return null;
	const { priceProfileType, persons } = priceProfile;

	if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
		const paxDetailsArray = Object.entries(tourSelectionMap || {})
			.filter(([_, paxNum]) => paxNum !== 0)
			.map(([paxType, paxNum]) => {
				const { displayName } =
					persons.find((person: any) => person?.type === paxType) ||
					{};
				const name =
					(Number(paxNum) > 1
						? strings.CP_PERSON_TYPES[paxType]?.plural
						: strings.CP_PERSON_TYPES[paxType]?.singular) ||
					displayName;
				const paxSelectionText = `${paxNum} ${name}`;
				return paxSelectionText;
			});

		return paxDetailsArray?.length === 1
			? paxDetailsArray[0]
			: paxDetailsArray?.join(', ');
	}

	const { tourGroupSize } = selectionState ?? {};
	if (Number(tourGroupSize) > 0) {
		return strings.formatString(strings.PPD_GROUP_SIZE, tourGroupSize || 0);
	}

	return '';
};

export const getModifiedTourIdOrder = (
	tourIds: Array<number>,
	recommendedTourId: number,
) => {
	const tempTourIds = tourIds || [];
	if (tempTourIds?.includes(recommendedTourId)) {
		if (
			tempTourIds?.indexOf(recommendedTourId) !==
			tempTourIds?.length - 1
		) {
			tempTourIds.splice(tempTourIds.indexOf(recommendedTourId), 1);
			tempTourIds.push(recommendedTourId);
		}
	}

	return tempTourIds;
};

export const getPreviousTourId = (tourIds: number[], avlTourId: number) =>
	tourIds?.find(tourId => tourId !== avlTourId);

export const checkIfComboUpsellTGID_TID = (
	tourGroupId: string,
	tourId: string,
) => {
	const mappedTID = COMBO_UPSELL_TGID_TID_MAP[tourGroupId];

	if (Array.isArray(mappedTID)) {
		return Boolean(mappedTID?.includes(tourId));
	}

	return mappedTID === tourId;
};
