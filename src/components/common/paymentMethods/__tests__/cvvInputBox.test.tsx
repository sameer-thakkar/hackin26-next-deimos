import React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import { renderWithEnv } from 'Tests/helper';

import { CvvInputBox } from 'Components/common/paymentMethods/cvvInputBox';

import {
	initialStateForSelect,
	supportedPaymentMethods,
} from 'Constants/mocks/booking';

const initialState = cloneDeep({
	...initialStateForSelect,
	paymentGatewayStore: { supportedPaymentMethods },
});

describe('CvvInputBox', () => {
	const onCvvChangeMock = jest.fn();

	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should render correctly with default props', () => {
		renderWithEnv(
			<CvvInputBox
				onCvvChange={onCvvChangeMock}
				cvvValue=''
				cardScheme='visa'
			/>,
			{
				initialState: initialState,
			},
		);

		expect(screen.getByText('CVV')).toBeInTheDocument();
		expect(screen.getByRole('textbox')).toBeInTheDocument();
	});

	it('should render without title when showTitle is false', () => {
		renderWithEnv(
			<CvvInputBox
				onCvvChange={onCvvChangeMock}
				cvvValue=''
				showTitle={false}
				cardScheme='visa'
			/>,
			{
				initialState: initialState,
			},
		);

		expect(screen.queryByText('CVV')).not.toBeInTheDocument();
	});

	it('should call onCvvChange when input changes', async () => {
		const user = userEvent.setup();

		renderWithEnv(
			<CvvInputBox
				onCvvChange={onCvvChangeMock}
				cvvValue=''
				cardScheme='visa'
			/>,
			{
				initialState: initialState,
			},
		);

		const input = screen.getByRole('textbox');
		await user.type(input, '123');

		expect(onCvvChangeMock).toHaveBeenNthCalledWith(1, '1');
		expect(onCvvChangeMock).toHaveBeenNthCalledWith(2, '2');
		expect(onCvvChangeMock).toHaveBeenNthCalledWith(3, '3');
	});

	it('should display error message when provided', () => {
		renderWithEnv(
			<CvvInputBox
				onCvvChange={onCvvChangeMock}
				cvvValue=''
				error='Invalid CVV'
				cardScheme='visa'
			/>,
			{
				initialState: initialState,
			},
		);

		expect(screen.getByText('Invalid CVV')).toBeInTheDocument();
	});
});
