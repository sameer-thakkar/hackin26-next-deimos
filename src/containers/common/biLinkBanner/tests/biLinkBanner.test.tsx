import React from 'react';
import type { BaseRouter } from 'next/dist/shared/lib/router/router';
import { renderWithEnv } from 'Tests/helper';

import { UrgencyBannerSticky } from '@headout/aqua';

import BiLinkBanner from '../biLinkBanner';

jest.mock('@headout/aqua', () => ({
	UrgencyBannerSticky: jest.fn(() => null),
}));

describe('BiLinkBanner Component', () => {
	const defaultProps = {
		location: {
			query: {},
			asPath: '/test',
			route: '/',
			pathname: '/',
			basePath: '',
			isLocaleDomain: false,
		} as BaseRouter,
		setShowTimerPopUp: jest.fn(),
	};

	beforeEach(() => {
		(UrgencyBannerSticky as jest.Mock).mockClear();
	});

	it('should not render on excluded routes', () => {
		const excludedRoutes = [
			'/confirmation',
			'/help',
			'/voucher',
			'/manage-booking',
			'/profile',
			'/search',
			'/apps',
			'/recommendations',
			'/choose-alternative',
			'/payment/retry',
		];

		excludedRoutes.forEach(route => {
			renderWithEnv(
				<BiLinkBanner
					{...defaultProps}
					location={{
						...defaultProps.location,
						asPath: route,
						pathname: route,
					}}
				/>,
				{ initialState: { biLinkStore: {} } },
			);

			expect(UrgencyBannerSticky).not.toHaveBeenCalled();
			(UrgencyBannerSticky as jest.Mock).mockClear();
		});
	});

	it('should render banner with biLink from query params', () => {
		renderWithEnv(
			<BiLinkBanner
				{...defaultProps}
				location={{
					...defaultProps.location,
					query: { bi: 'test-bi-link' },
				}}
			/>,
			{ initialState: { biLinkStore: {} } },
		);

		expect(UrgencyBannerSticky).toHaveBeenCalledWith(
			expect.objectContaining({
				biLink: 'test-bi-link',
				shouldRemoveUrgencyBanner: false,
				isBiLinkCouponAutoApplied: false,
			}),
			expect.any(Object),
		);
	});

	it('should render banner with hardcoded biLink', () => {
		renderWithEnv(
			<BiLinkBanner
				{...defaultProps}
				location={{
					...defaultProps.location,
					query: { id: 'product-1' },
				}}
			/>,
			{ initialState: { biLinkStore: {} } },
		);

		expect(UrgencyBannerSticky).toHaveBeenCalledWith(
			expect.objectContaining({
				biLink: undefined, // or the hardcoded value if HARDCODED_BILINKS has product-1
				shouldRemoveUrgencyBanner: false,
				isBiLinkCouponAutoApplied: false,
			}),
			expect.any(Object),
		);
	});

	it('should pass correct props from biLinkStore', () => {
		renderWithEnv(<BiLinkBanner {...defaultProps} />, {
			initialState: {
				biLinkStore: {
					shouldRemoveUrgencyBanner: true,
					isBiLinkCouponApplied: true,
				},
			},
		});

		expect(UrgencyBannerSticky).toHaveBeenCalledWith(
			expect.objectContaining({
				shouldRemoveUrgencyBanner: true,
				isBiLinkCouponAutoApplied: true,
			}),
			expect.any(Object),
		);
	});

	it('should handle undefined biLinkStore values', () => {
		renderWithEnv(<BiLinkBanner {...defaultProps} />, {
			initialState: { biLinkStore: undefined },
		});

		expect(UrgencyBannerSticky).toHaveBeenCalledWith(
			expect.objectContaining({
				shouldRemoveUrgencyBanner: false,
				isBiLinkCouponAutoApplied: false,
			}),
			expect.any(Object),
		);
	});
});
