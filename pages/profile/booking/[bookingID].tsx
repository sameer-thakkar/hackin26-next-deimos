import { Voucher } from '@headout/aqua';

import { ImageViewer } from 'Components/common/vouchers/voucher/imageViewer';

const Booking = () => {
	return (
		<div
			className='voucher-mobile-container'
			style={{ display: 'flex', flexDirection: 'column' }}
		>
			<Voucher ImageViewer={ImageViewer} />
		</div>
	);
};

export default Booking;
