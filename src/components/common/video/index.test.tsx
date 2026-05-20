import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import Video from './index';

jest.mock('Hooks/useOnScreen', () => ({
	__esModule: true,
	default: jest.fn(() => false),
}));

describe('Video', () => {
	let requestAnimationFrameSpy: jest.SpyInstance;

	beforeEach(() => {
		requestAnimationFrameSpy = jest
			.spyOn(window, 'requestAnimationFrame')
			.mockImplementation(callback => {
				callback(0);
				return 0;
			});
	});

	afterEach(() => {
		requestAnimationFrameSpy.mockRestore();
	});

	it('loads the video directly when deferVideoLoad is true without a fallback image', async () => {
		const { container } = render(
			<Video url='https://example.com/video.mp4' deferVideoLoad />,
		);

		await waitFor(() => {
			expect(container.querySelector('video')).toBeInTheDocument();
		});
	});

	it('loads the video directly when deferVideoLoad is true and useVideoPoster is true', async () => {
		const { container } = render(
			<Video
				url='https://example.com/video.mp4'
				deferVideoLoad
				useVideoPoster
				fallbackImage={{
					url: 'https://cdn-imgix-open.headout.com/image.jpg',
				}}
			/>,
		);

		await waitFor(() => {
			expect(container.querySelector('video')).toBeInTheDocument();
		});
	});

	it('keeps the video deferred until the fallback image loads', async () => {
		const { container } = render(
			<Video
				url='https://example.com/video.mp4'
				deferVideoLoad
				width={320}
				height={180}
				fallbackImage={{
					url: 'https://cdn-imgix-open.headout.com/image.jpg',
					altText: 'Video fallback',
				}}
			/>,
		);

		expect(screen.getByAltText('Video fallback')).toBeInTheDocument();
		expect(container.querySelector('video')).not.toBeInTheDocument();

		fireEvent.load(screen.getByAltText('Video fallback'));

		await waitFor(() => {
			expect(container.querySelector('video')).toBeInTheDocument();
		});
	});

	it('loads the video when the deferred fallback image fails to load', async () => {
		const { container } = render(
			<Video
				url='https://example.com/video.mp4'
				deferVideoLoad
				width={320}
				height={180}
				fallbackImage={{
					url: 'https://cdn-imgix-open.headout.com/broken-image.jpg',
					altText: 'Broken video fallback',
				}}
			/>,
		);

		expect(
			screen.getByAltText('Broken video fallback'),
		).toBeInTheDocument();
		expect(container.querySelector('video')).not.toBeInTheDocument();

		fireEvent.error(screen.getByAltText('Broken video fallback'));

		await waitFor(() => {
			expect(container.querySelector('video')).toBeInTheDocument();
		});
	});
});
