import { Voucher } from '@headout/aqua';

import { ImageViewer } from 'Components/common/vouchers/voucher/imageViewer';

const Booking = () => {
	return (
		<div
			className='voucher-mobile-container'
			style={{ display: 'flex', flexDirection: 'column' }}
		>
			<Voucher ImageViewer={ImageViewer} serviceName='Deimos' />
		</div>
	);
};

export default Booking;
