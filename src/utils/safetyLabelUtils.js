import { strings } from 'Constants/strings';
import { COUNTRY_CODES } from 'Constants/constants';

export const getSafetyBannerDescription = countryCode => {
	switch (true) {
		case countryCode === COUNTRY_CODES.FR.ISO2:
			return strings.SAFE_EXPERIENCE.EU_DESCRIPTION;
		case countryCode === COUNTRY_CODES.IT.ISO2:
			return strings.SAFE_EXPERIENCE.IT_DESCRIPTION;
		default:
			return strings.SAFE_EXPERIENCE.GENERAL_DESCRIPTION;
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
