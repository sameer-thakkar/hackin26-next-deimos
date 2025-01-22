import React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import { ImageViewer } from './imageViewer';

describe('Voucher > ImageViewer', () => {
	const mockOnClose = jest.fn();
	const images = ['image1.jpg', 'image2.jpg', 'image3.jpg'];

	afterEach(() => {
		jest.clearAllMocks();
	});

	it('renders correctly when open', () => {
		renderWithEnv(
			<ImageViewer
				images={images}
				isOpen={true}
				currentIndex={0}
				onClose={mockOnClose}
			/>,
		);

		images.forEach((image, index) => {
			expect(
				screen.getByAltText(`Voucher Location ${index}`),
			).toBeInTheDocument();
		});

		expect(
			screen.getByTestId('voucher-image-viewer-close-button'),
		).toBeInTheDocument();
	});

	it('does not render when closed', () => {
		renderWithEnv(
			<ImageViewer
				images={images}
				isOpen={false}
				currentIndex={0}
				onClose={mockOnClose}
			/>,
		);

		images.forEach((image, index) => {
			expect(
				screen.queryByAltText(`Voucher Location ${index}`),
			).not.toBeInTheDocument();
		});

		expect(
			screen.queryByTestId('voucher-image-viewer-close-button'),
		).not.toBeInTheDocument();
	});

	it('calls onClose when close button is clicked', async () => {
		renderWithEnv(
			<ImageViewer
				images={images}
				isOpen={true}
				currentIndex={0}
				onClose={mockOnClose}
			/>,
		);

		await userEvent.click(
			screen.getByTestId('voucher-image-viewer-close-button'),
		);
		expect(mockOnClose).toHaveBeenCalledTimes(1);
	});
});
