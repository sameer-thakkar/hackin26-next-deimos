import { useState } from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import { renderWithEnv } from 'Tests/helper';

import { initialStateForSelect } from 'Constants/mocks/booking';

import { CheckoutFootnote } from './checkoutFootnote';

const Wrapper = () => {
	const [checkboxState, setCheckboxState] = useState(false);

	return (
		<CheckoutFootnote
			host='ho.com'
			checkboxState={checkboxState}
			onCheckboxToggle={(_: any) => setCheckboxState(true)}
		/>
	);
};

describe('Mobile >> Checkout Footnote', () => {
	it('should render the component successfully', async () => {
		const initialState = cloneDeep(initialStateForSelect);

		initialState.domainConfig = {
			showCheckoutFlow: true,
			userSubscriptionBox: {
				show: true,
			},
			showDownloadHeadoutApp: true,
			login: {
				showWrapper: true,
			},
			showFooter: true,
			showFooterOnBookingFlow: true,
			faviconUrl:
				'https://www.headout.com/static/favicons/favicon-32x32.png',
			showWhyHeadoutBlock: true,
			showCashbackInfo: true,
			showSearch: true,
			host: 'https://www.test-headout.com',
			logo: {
				showLogo: true,
				invertLogo: false,
				showPoweredLogo: false,
				logoUrl:
					'https://cdn-imgix-open.headout.com/logo/svg/Headout_logo_purps.svg',
				redirectLink: '/',
			},
			showHelpLink: true,
			showWishlist: true,
			payment: {
				enableApplePay: false,
			},
			id: 191,
			showHeadoutPromise: true,
			disableLiveChat: true,
			showCitiesList: true,
			privacyPolicy: {
				link: '/privacy-policy',
				show: true,
			},
			showHeadoutPitch: true,
			cashback: {
				showInfo: true,
			},
			homepageURL: 'https://www.headout.com',
			termsOfUsage: {
				link: '/terms-of-use',
				show: true,
			},
			name: 'Test Headout',
			SEO: {
				indexDomain: false,
			},
			category: {
				restrict: false,
			},
		};

		const { container } = renderWithEnv(<Wrapper />, {
			initialState: initialState,
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					id: '9379',
					slug: ['checkout'],
				},
			},
		});

		expect(
			screen.getByText(
				'You will get exclusive access to insider only deals, personalised offers and updates. You can unsubscribe anytime.',
			),
		).toBeInTheDocument();

		expect(
			screen.getByText(
				'Do not send me offers over email or updates on Whatsapp',
			),
		).toBeInTheDocument();

		const checkboxDiv = container.querySelector('.checkbox') as Element;

		expect(checkboxDiv).toBeInTheDocument();
		expect(checkboxDiv).toHaveAttribute('aria-checked', 'false');

		await userEvent.click(checkboxDiv);

		expect(checkboxDiv).toHaveAttribute('aria-checked', 'true');
	});
});
