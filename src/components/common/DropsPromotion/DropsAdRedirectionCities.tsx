import {
	DROPS_AD_REDIRECTION_PAGE_EXPERIENCES_IMAGES,
	DROPS_AD_REDIRECTION_PAGE_QR_CODE_IMAGES,
} from './constants';
import { DropsAdRedirectionPage } from './DropsAdRedirectionPage';

export const ParisDropsRedirectionPage = () => {
	return (
		<DropsAdRedirectionPage
			cityName={`Paris'`}
			priceDrop={'€10'}
			percentageOff={'80%'}
			rightImageUrl={DROPS_AD_REDIRECTION_PAGE_EXPERIENCES_IMAGES.PARIS}
			qrCodeImageUrl={DROPS_AD_REDIRECTION_PAGE_QR_CODE_IMAGES.PARIS}
		/>
	);
};

export const RomeDropsRedirectionPage = () => {
	return (
		<DropsAdRedirectionPage
			cityName={`Rome's`}
			priceDrop={'€10'}
			percentageOff={'80%'}
			rightImageUrl={DROPS_AD_REDIRECTION_PAGE_EXPERIENCES_IMAGES.ROME}
			qrCodeImageUrl={DROPS_AD_REDIRECTION_PAGE_QR_CODE_IMAGES.ROME}
		/>
	);
};
