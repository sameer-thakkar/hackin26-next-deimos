import React from 'react';

import LSpan from '../common/localizedTags/localizedSpan';

type Props = {
    className?: string;
    text?: string;
    onClick?: (...args: any[]) => any;
};

const ProductFooterButton = ({ className, text, onClick }: Props) => (
	<div className='product-footer'>
		<div
			className={`book-now ${className ? className.toString() : ''}`}
			onClick={onClick}
		>
			<LSpan>{text}</LSpan>
		</div>
	</div>
);

export default ProductFooterButton;
