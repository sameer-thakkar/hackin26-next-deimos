import dynamic from 'next/dynamic';

const Voucher = dynamic(() =>
	import('@headout/aqua').then(module => module.Voucher),
);

const Booking = () => {
	return (
		<div className='voucher-mobile-container'>
			<Voucher />
		</div>
	);
};

export default Booking;
