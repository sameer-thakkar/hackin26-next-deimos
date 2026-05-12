import { useEffect } from 'react';
import Head from 'next/head';

import { BrandLoader } from 'Components/common/brandLoader';
import { PaymentVerificationLayoutWithLoader } from 'Components/desktop/verificationPage/loaderAndLayout';

import { useShowVerificationLoader } from 'Hooks/payment/confirmation/useShowVerificationLoader';
import { read, remove } from 'Utils/sessionStoreUtil';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { CONFIRMATION_SPINNER_LOADER_FLAG } from 'Constants/constants';

export const ConfirmationPageLoader = ({
	isLoading,
}: {
	isLoading: boolean;
}) => {
	const intl = useIntlAdapter();
	const showVerificationLoader = useShowVerificationLoader();

	// Clean up spinner loader flag when loading completes
	useEffect(() => {
		if (!isLoading) remove(CONFIRMATION_SPINNER_LOADER_FLAG);
	}, [isLoading]);

	// Prevent server-side rendering - loader depends on document.referrer
	if (typeof window === 'undefined') {
		return null;
	}

	// Check if Apple Pay redirect requires spinner loader
	const showSpinnerLoader = read(CONFIRMATION_SPINNER_LOADER_FLAG) === 'true';

	if (showSpinnerLoader) {
		return (
			<>
				<Head>
					<title>{intl.t('CONFIRMATION_PAGE_TITLE')}</title>
				</Head>
				<PaymentVerificationLayoutWithLoader
					showPaymentProcessingLoader={false}
					showSpinnerLoader={true}
				/>
			</>
		);
	}

	if (showVerificationLoader) {
		return (
			<>
				<Head>
					<title>{intl.t('CONFIRMATION_PAGE_TITLE')}</title>
				</Head>
				<PaymentVerificationLayoutWithLoader pageType='verification' />
			</>
		);
	}

	return (
		<>
			<Head>
				<title>{intl.t('CONFIRMATION_PAGE_TITLE')}</title>
			</Head>
			<BrandLoader isLoading />
		</>
	);
};
