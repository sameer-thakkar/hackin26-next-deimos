import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockAPICall, renderWithEnv } from 'Tests/helper';

import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';

import BottomBar from './bottomBar';

describe('mWeb >> BottomBar', () => {
	it('should render the component successfully', async () => {
		const onNextClickHandler = jest.fn();
		mockAPICall({
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v1/live-inventory`,
			method: 'post',
			status: 200,
			response: {
				success: false,
			},
		});

		renderWithEnv(
			<BottomBar
				id='9379'
				show={true}
				nextRoute=''
				nextUrl=''
				drawerType='Time Drawer'
				error=''
				isOpenDated={false}
				isRevampExp={false}
				onNextClickHandler={onNextClickHandler}
				tourId='17000'
				isPaxStage
			/>,
			{
				initialState: initialStateForSelectMultiDate,
			},
		);

		expect(screen.getByText('English Guided Tour')).toBeInTheDocument();
		expect(screen.getByText('Mon, Sep 25, 9:30 AM')).toBeInTheDocument();
		const nextCTA = screen.getByText('Next');
		await act(async () => {
			await userEvent.click(nextCTA);
			expect(onNextClickHandler).toBeCalledWith(true);
		});
	});
});
