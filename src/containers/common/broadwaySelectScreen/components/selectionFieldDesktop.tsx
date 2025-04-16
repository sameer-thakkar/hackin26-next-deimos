import React from 'react';

import {
	delimiterStyles,
	selectionFieldHeading,
	selectionFieldStyles,
	selectionValueStyles,
	selectionValueWrapperStyles,
} from '../styles';

type ISelectionFieldDesktopProps = {
	heading: string;
	icon: React.ReactNode;
	clickHandler: () => void;
	content: React.ReactNode[];
};

export const SelectionFieldDesktop = ({
	heading,
	icon,
	clickHandler,
	content,
}: ISelectionFieldDesktopProps) => {
	return (
		<div
			data-qa-marker={`broadway-select-${heading}-field`}
			onClick={clickHandler}
			className={selectionFieldStyles}
		>
			<div>
				<p
					data-qa-marker={`broadway-select-${heading}-heading`}
					className={selectionFieldHeading}
				>
					{heading}
				</p>
				<div className={selectionValueWrapperStyles}>
					{content.map((ele: React.ReactNode, index: number) => {
						return (
							<>
								{index > 0 && (
									<div className={delimiterStyles} />
								)}
								<div
									data-qa-marker={`broadway-selection-value-${
										content.length === 1
											? 'pax'
											: index === 0
											? 'date'
											: 'time'
									}`}
									key={index}
									className={selectionValueStyles}
								>
									{ele}
								</div>
							</>
						);
					})}
				</div>
			</div>
			{icon}
		</div>
	);
};
