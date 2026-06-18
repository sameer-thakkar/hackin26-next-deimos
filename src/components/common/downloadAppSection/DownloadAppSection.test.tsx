import React, { act } from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react';

import PlatformUtils from 'Utils/platformUtils';

import DownloadAppSection from './index';

jest.mock('Hooks/useAppSelector', () => ({
	useAppSelector: () => 'en',
}));

describe('Desktop > DownloadAppSection', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		jest.spyOn(PlatformUtils, 'isDesktop').mockReturnValue(true);
	});

	it('matches snapshot before background is loaded', () => {
		const { container } = render(<DownloadAppSection />);
		expect(container).toMatchSnapshot();
	});

	it('matches snapshot after background is loaded', async () => {
		const { container } = render(<DownloadAppSection />);
		const img = container.querySelector(
			'[data-qa-marker="download-app-section"] img',
		);
		await act(async () => {
			fireEvent.load(img!);
		});
		await waitFor(() => {
			expect(container).toMatchSnapshot();
		});
	});
});

describe('Mobile > DownloadAppSection', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		jest.spyOn(PlatformUtils, 'isDesktop').mockReturnValue(false);
	});

	it('matches snapshot before background is loaded', () => {
		const { container } = render(<DownloadAppSection />);
		expect(container).toMatchSnapshot();
	});

	it('matches snapshot after background is loaded', async () => {
		const { container } = render(<DownloadAppSection />);
		const img = container.querySelector(
			'[data-qa-marker="download-app-section"] img',
		);
		await act(async () => {
			fireEvent.load(img!);
		});
		await waitFor(() => {
			expect(container).toMatchSnapshot();
		});
	});
});
