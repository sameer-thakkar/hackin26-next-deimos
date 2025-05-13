import React from 'react';

import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { EditSmall } from 'Assets/svg/editSmall';

const sectionFieldMobileStyles = css({
	paddingBottom: 'space.12',
	'& .heading': {
		display: 'flex',
		gap: 'space.6',
		alignItems: 'center',

		'& .title': {
			textStyle: 'Semantics/UI Label/Small (Heavy)',
			color: 'semantic.text.grey.3',
		},
	},

	'& .content-wrapper': {
		marginTop: 'space.4',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		width: '100%',
	},

	'& .content': {
		display: 'flex',
		alignItems: 'center',
		gap: 'space.6',

		'& .delimiter': {
			width: '3px',
			height: '3px',
			borderRadius: '50%',
			backgroundColor: 'semantic.text.grey.2',
			marginTop: 'space.4',
		},

		'& .content-item': {
			textStyle: 'Semantics/UI Label/Regular (Heavy)',
			color: 'semantic.text.grey.2',
		},
	},
});

type ISectionFieldMobileProps = {
	heading: string;
	icon: React.ReactNode;
	clickHandler: () => void;
	content: string[];
	isDate?: boolean;
};

export const SelectionFieldMobile = ({
	heading,
	icon,
	clickHandler,
	content,
	isDate = false,
}: ISectionFieldMobileProps) => {
	return (
		<div
			style={{ width: isDate ? '65%' : '35%' }}
			onClick={clickHandler}
			className={sectionFieldMobileStyles}
		>
			<div className='heading'>
				<div className='icon'>{icon}</div>
				<div
					data-qa-marker={`broadway-selection-heading-${heading.toLowerCase()}`}
					className='title'
				>
					{heading.toUpperCase()}
				</div>
			</div>
			<div className='content-wrapper'>
				<div className='content'>
					{content.map((item: any, index: number) => (
						<>
							<Conditional if={index !== 0}>
								<div className='delimiter' />
							</Conditional>
							<div
								data-qa-marker={`broadway-selection-value-${
									content.length === 1
										? 'pax'
										: index === 0
										? 'date'
										: 'time'
								}`}
								key={index}
								className='content-item'
							>
								{item}
							</div>
						</>
					))}
				</div>
				<div
					data-qa-marker={
						isDate
							? 'broadway-selection-edit-date-icon'
							: 'broadway-selection-edit-time-icon'
					}
					className='edit-icon'
				>
					<EditSmall />
				</div>
			</div>
		</div>
	);
};
