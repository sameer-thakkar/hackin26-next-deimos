import React from 'react';

type Props = {
    children?: any;
    visible?: boolean;
};

const PopUpFooter =(props: Props) => {
	const { visible, children } = props;
	return (
		<div
			className={`core-popup-footer ${visible ? 'core-popup-show' : ''}`}
		>
			<div className='core-popup-footer-body'>{children}</div>
		</div>
	);
};

export default PopUpFooter;
