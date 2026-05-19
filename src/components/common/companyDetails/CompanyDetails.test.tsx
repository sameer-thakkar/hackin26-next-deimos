import React from 'react';
import { render } from '@testing-library/react';

import PlatformUtils from 'Utils/platformUtils';

import CompanyDetails from './index';

jest.mock('next/router', () => require('next-router-mock'));

jest.mock('Utils/helmetUtils', () => ({
	__esModule: true,
	default: () => <div data-testid='mock-helmet-utilities' />,
}));

describe('Desktop > CompanyDetails', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		jest.spyOn(PlatformUtils, 'isDesktop').mockReturnValue(true);
	});

	it('matches snapshot', () => {
		const { container } = render(<CompanyDetails />);
		expect(container).toMatchSnapshot();
	});
});

describe('Mobile > CompanyDetails', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		jest.spyOn(PlatformUtils, 'isDesktop').mockReturnValue(false);
	});

	it('matches snapshot', () => {
		const { container } = render(<CompanyDetails />);
		expect(container).toMatchSnapshot();
	});
});
