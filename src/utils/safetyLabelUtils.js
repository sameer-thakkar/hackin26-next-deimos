import { strings } from 'Constants/strings';

export const getSafetyBannerDescription = ({
	cityCode: _c,
	countryCode: _co,
	type,
}) => {
	return type === 'SAFETY_BANNERS_TYPE_EXPERIENCE_PAGE'
		? { TEXT: strings.SAFE_EXPERIENCE.EXPERIENCE_DESCRIPTION }
		: { TEXT: strings.SAFE_EXPERIENCE.GENERAL_DESCRIPTION };
};
export const getSafetyBannerHeading = () => {
	return strings.SAFE_EXPERIENCE.HEADING;
};
