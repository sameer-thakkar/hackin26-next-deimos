import { render, screen } from '@testing-library/react';

import {
	DEVICE_TYPE,
	HOME_PAGE_VIDEO_BANNER_DWEB,
	HOME_PAGE_VIDEO_BANNER_MWEB,
} from 'Constants/constants';

import StaticBanner from './staticBanner';

jest.mock('next/dynamic', () => (loader: unknown) => {
	const loaderSource =
		typeof loader === 'function' ? loader.toString() : String(loader);

	const DynamicComponent = () => {
		if (loaderSource.includes('Components/common/searchBox')) {
			return <div data-testid='mobile-search' />;
		}

		if (loaderSource.includes('Containers/desktop/universalSearch')) {
			return <div data-testid='desktop-search' />;
		}

		return <div data-testid='dynamic-component' />;
	};

	DynamicComponent.displayName = 'DynamicComponent';

	return DynamicComponent;
});

jest.mock('Components/common/video', () => ({
	__esModule: true,
	default: ({ url }: { url: string }) => (
		<div data-testid='banner-video' data-url={url} />
	),
}));

jest.mock('Utils/platformUtils', () => ({
	__esModule: true,
	default: {
		isDesktop: jest.fn(() => true),
	},
}));

describe('StaticBanner', () => {
	const banner = { redirectUrl: '/', imageUrl: '/banner.png' };

	it('renders the mobile banner branch when deviceType is mobile', () => {
		render(
			<StaticBanner banner={banner} deviceType={DEVICE_TYPE.MOBILE} />,
		);

		expect(screen.getByTestId('banner-video')).toHaveAttribute(
			'data-url',
			HOME_PAGE_VIDEO_BANNER_MWEB,
		);
	});

	it('renders the desktop banner branch when deviceType is desktop', () => {
		render(
			<StaticBanner banner={banner} deviceType={DEVICE_TYPE.DESKTOP} />,
		);

		expect(screen.getByTestId('banner-video')).toHaveAttribute(
			'data-url',
			HOME_PAGE_VIDEO_BANNER_DWEB,
		);
	});
});
