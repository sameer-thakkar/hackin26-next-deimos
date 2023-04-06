import React from 'react';

type Props = {
    show?: boolean;
    text?: string;
};

const SeatsPopup = ({ show, text }: Props) => (
	<div className={`seats-popup-container${show ? ' visible' : ''}`}>
		<div className='popup-text-wrapper'>
			<span>{text}</span>
		</div>
		<div className='popup-arrow-down' />
	</div>
);

export default SeatsPopup;
