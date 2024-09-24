import React from 'react';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { SortIconSvg } from 'Assets/svg/sortIcon';

import { strings } from 'Constants/strings';

interface Props {
	clickCallback?: any;
	className?: string;
	children?: any;
}

const buttonWrapper = css({
	marginTop: 'space.24',
	bottom: '5.625rem',
	display: 'flex',
	flexDirection: 'row',
	left: '50%',
	position: 'fixed',
	textAlign: 'center',
	transform: 'translateX(-50%)',
	zIndex: 1,
});

const FloatingButton = (props: Props) => {
	const { clickCallback } = props;
	const clickEvent = () => {
		if (clickCallback) clickCallback();
	};
	return (
		<div className={buttonWrapper}>
			<Button
				as='button'
				size={'small'}
				variant={'primary'}
				btnType={'white'}
				state={'default'}
				primaryText={strings.CPF_SORT_BY}
				icon={<SortIconSvg />}
				iconPosition='trailing'
				onClick={clickEvent}
				data-qa-marker={'sortby-button'}
				data-qa-id={'sortby-button'}
			/>
		</div>
	);
};

export default FloatingButton;
