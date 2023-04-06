
import React from 'react';

import LSpan from 'Components/common/localizedTags/localizedSpan';

type Props = {
    onClick?: (...args: any[]) => any;
    text?: string;
    product?: any; // TODO: PropTypes.obj
    lang?: string;
};

const FullWidthButton = ({ onClick, text, product, lang }: Props) => {
	return (
		<div
			className='button-wrapper-full-width'
// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onClick={() => onClick({ product, lang })}
		>
			<LSpan className='text'>{text}</LSpan>
		</div>
	);
};

export default FullWidthButton;
