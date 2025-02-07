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
		<div onClick={clickHandler} className={selectionFieldStyles}>
			<div>
				<p className={selectionFieldHeading}>{heading}</p>
				<div className={selectionValueWrapperStyles}>
					{content.map((ele: React.ReactNode, index: number) => {
						return (
							<>
								{index > 0 && (
									<div className={delimiterStyles} />
								)}
								<div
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
