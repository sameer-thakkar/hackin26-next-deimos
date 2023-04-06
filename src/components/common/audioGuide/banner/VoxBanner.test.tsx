import { render, screen } from '@testing-library/react';

import { useMediaQuery } from 'Hooks/useMediaQuery';

import VoxBanner from './VoxBanner';

jest.mock('next/image', () => ({
	__esModule: true,
	default: (props: any) => {
		return <img {...props} />;
	},
}));

jest.mock('Constants/strings', () => ({
	strings: {
		WE_HOPE_YOU_ENJOY_EXPERIENCE: 'WE_HOPE_YOU_ENJOY_EXPERIENCE',
		HAPPY_HEADOUTING: 'HAPPY_HEADOUTING',
	},
}));

jest.mock('Hooks/useMediaQuery');
jest.mock('Components/common/localizedTags/localizedParagraph', () => ({
	__esModule: true,
	default: (props: any) => {
		return (
			<div data-testid='LP' {...props}>
				{props.children}
			</div>
		);
	},
}));
jest.mock('Components/common/localizedTags/localizedHeading2', () => ({
	__esModule: true,
	default: (props: any) => {
		return (
			<div data-testid='LH2' {...props}>
				{props.children}
			</div>
		);
	},
}));

const mockedCustomHook = jest.mocked(useMediaQuery);

afterEach(() => {
	mockedCustomHook.mockClear();
});

describe('Inital render', () => {
	it('Initial render when the device is mobile', () => {
		mockedCustomHook.mockReturnValueOnce(true);
		render(<VoxBanner />);

		const image = screen.getByAltText('audioGuide-banner');

		const localizedParagraph = screen.getByTestId('LP');
		const localizedHeading2 = screen.getByTestId('LH2');

		expect(localizedParagraph.textContent).toEqual(
			'WE_HOPE_YOU_ENJOY_EXPERIENCE',
		);
		expect(localizedParagraph).toBeInTheDocument();
		expect(localizedParagraph.attributes.length).toEqual(1);

		expect(localizedHeading2).toBeInTheDocument();
		expect(localizedHeading2.textContent).toEqual('HAPPY_HEADOUTING');
		expect(localizedHeading2.attributes.length).toEqual(1);

		expect(image.attributes.length).toEqual(4);
		expect(image).toHaveAttribute(
			'src',
			'https://cdn-imgix-open.headout.com/audio-guide/mobile-banner.png',
		);
		expect(image).toHaveAttribute('width', '506');
		expect(image).toHaveAttribute('height', '420');
		expect(image).toHaveAttribute('alt', 'audioGuide-banner');
	});

	it('Initial render when the device is not mobile', () => {
		mockedCustomHook.mockReturnValueOnce(false);
		render(<VoxBanner />);

		const image = screen.getByAltText('audioGuide-banner');
		const localizedParagraph = screen.queryByTestId('LP');
		const localizedHeading2 = screen.getByTestId('LH2');

		expect(localizedParagraph?.textContent).toEqual(
			'WE_HOPE_YOU_ENJOY_EXPERIENCE',
		);
		expect(localizedParagraph?.attributes.length).toEqual(1);
		expect(localizedParagraph).toBeInTheDocument();

		expect(localizedHeading2).toBeInTheDocument();
		expect(localizedHeading2.attributes.length).toEqual(1);
		expect(localizedHeading2.textContent).toEqual('HAPPY_HEADOUTING');

		expect(image.attributes.length).toEqual(4);
		expect(image).toHaveAttribute(
			'src',
			`https://cdn-imgix-open.headout.com/audio-guide/desktop-banner.png`,
		);
		expect(image).toHaveAttribute('width', '506');
		expect(image).toHaveAttribute('height', '280');
		expect(image).toHaveAttribute('alt', 'audioGuide-banner');
	});
});
