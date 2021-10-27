import { strings } from 'Constants/strings';
import { COUNTRY_CODES } from 'Constants/constants';

export const getSafetyBannerDescription = ({ countryCode, type }) => {
	switch (true) {
		case countryCode === COUNTRY_CODES.FR.ISO2:
			return strings.SAFE_EXPERIENCE.EU_DESCRIPTION;
		case countryCode === COUNTRY_CODES.IT.ISO2:
			return strings.SAFE_EXPERIENCE.IT_DESCRIPTION;
		case countryCode === COUNTRY_CODES.SG.ISO2:
			return strings.SAFE_EXPERIENCE.SG_DESCRIPTION;
		case countryCode === COUNTRY_CODES.AU.ISO2:
			return strings.SAFE_EXPERIENCE.AU_DESCRIPTION;
		default:
			return type === 'SAFETY_BANNERS_TYPE_EXPERIENCE_PAGE'
				? strings.SAFE_EXPERIENCE.EXPERIENCE_DESCRIPTION
				: strings.SAFE_EXPERIENCE.GENERAL_DESCRIPTION;
	}
};
export const getSafetyBannerHeading = countryCode => {
	switch (true) {
		case countryCode === COUNTRY_CODES.FR.ISO2:
		case countryCode === COUNTRY_CODES.IT.ISO2:
			return strings.SAFE_EXPERIENCE.EU_HEADING;
		default:
			return strings.SAFE_EXPERIENCE.HEADING;
	}
};
