import React from 'react';

import { Button } from '@headout/eevee';
import { css as pixieCss } from '@headout/pixie/css';

const buttonWrapper = pixieCss({
	marginX: 'space.24',
});

interface Props {
	onClick?: any;
	text?: string;
	isLoading?: boolean;
	nextPageUrl?: string;
	classNames?: string;
}

const LoadingButton = (props: Props) => {
	const { isLoading, text, onClick, nextPageUrl } = props;
	return (
		<div className={buttonWrapper}>
			<Button
				as='anchor'
				href={nextPageUrl}
				size={'medium'}
				variant='secondary'
				btnType='black'
				state={isLoading ? 'loading' : 'default'}
				primaryText={text ?? ''}
				onClick={onClick}
				data-qa-marker='loading-button'
				data-qa-id='loading-button'
			/>
		</div>
	);
};

export default LoadingButton;
