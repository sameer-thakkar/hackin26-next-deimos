import dynamic from 'next/dynamic';

import { ImageViewer } from 'Components/common/vouchers/voucher/imageViewer';

const Voucher = dynamic(() =>
	import('@headout/aqua').then(module => module.Voucher),
);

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
