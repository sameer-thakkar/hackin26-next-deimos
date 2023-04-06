import React from 'react';
import DOMPurify from 'isomorphic-dompurify';

import { RedemptionContainer } from './style';

export default function RedemptionInstruction({
    data
}: any) {
	return (
		<RedemptionContainer>
			<div
				className='footer-instructions'
				dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(data) }}
			/>
		</RedemptionContainer>
	);
}
