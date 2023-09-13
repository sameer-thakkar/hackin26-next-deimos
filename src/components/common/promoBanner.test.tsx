import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import PromoBanner from './promoBanner';

describe('PromoBanner', () => {
	it('should successfully render the component', async () => {
		const onClickCloseBanner = jest.fn();

		render(
			<PromoBanner
				bannerNotification='Banner Notification'
				onClickCloseBanner={onClickCloseBanner}
			/>,
		);

		expect(screen.getByText('Banner Notification')).toBeInTheDocument();
		const closeBanner = screen.getByLabelText('Close banner');

		await userEvent.click(closeBanner);

		expect(onClickCloseBanner).toBeCalledTimes(1);
	});
});
