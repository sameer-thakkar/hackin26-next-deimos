import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { JOIN_HEADOUT_LINK } from 'Constants/constants';

import SupplierPortalButton from './SupplierPortalButton';

jest.mock('Utils/analytics', () => ({
	trackEvent: jest.fn(),
}));

jest.mock('I18n/useIntlAdapter', () => {
	const { createIntlAdapter } = require('I18n/createIntlAdapter');
	return {
		useIntlAdapter: () =>
			createIntlAdapter(require('../../i18n/messages/en.json')),
	};
});

describe('SupplierPortalButton', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	const getButton = (container: HTMLElement) =>
		container.querySelector(
			'[data-qa-marker="supplier-portal-button"]',
		) as HTMLElement;

	it('renders the CTA with correct text and link', () => {
		const { container } = renderWithEnv(<SupplierPortalButton />);

		const btn = getButton(container);
		expect(btn).toBeInTheDocument();
		expect(btn).toHaveAttribute('href', JOIN_HEADOUT_LINK);
		expect(btn).toHaveAttribute('target', '_blank');
		expect(btn).toHaveTextContent('Sell on Headout');
	});

	it('fires the analytics event on click', async () => {
		const { container } = renderWithEnv(<SupplierPortalButton />);

		await userEvent.click(getButton(container));

		expect(trackEvent).toHaveBeenCalledWith({
			eventName: ANALYTICS_EVENTS.HEADER.SUPPLIER_PORTAL_CTA_CLICKED,
		});
	});

	it('renders with secondary variant when header is transparent', () => {
		const { container } = renderWithEnv(
			<SupplierPortalButton isTransparentHeader />,
		);
		expect(getButton(container)).toBeInTheDocument();
	});

	it('renders with primary variant when header is opaque', () => {
		const { container } = renderWithEnv(
			<SupplierPortalButton isTransparentHeader={false} />,
		);
		expect(getButton(container)).toBeInTheDocument();
	});
});
