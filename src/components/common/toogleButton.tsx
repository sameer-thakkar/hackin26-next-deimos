import React from 'react';

type Props = {
    id?: string;
    onToggleChanged?: (...args: any[]) => any;
    checked?: boolean;
};

const ToggleButton = ({ id, onToggleChanged, checked }: Props) => (
	<div className='toggle-button-container'>
		<label className='switch'>
			<input
				type='checkbox'
				id={id}
				onChange={onToggleChanged}
				checked={checked}
			/>
			<span className='slider round' />
		</label>
	</div>
);

export default ToggleButton;
