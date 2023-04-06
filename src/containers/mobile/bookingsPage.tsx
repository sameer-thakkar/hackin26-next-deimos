import React from 'react';
import dynamic from 'next/dynamic';

const MyBookingsScreen = dynamic(() =>
	import('@headout/aqua').then(module => module.MyBookingsScreen),
);

class BookingsPage extends React.Component {
	render() {
		return <MyBookingsScreen />;
	}
}

export default BookingsPage;
