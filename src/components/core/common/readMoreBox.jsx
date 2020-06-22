import React from 'react';
import PropTypes from 'prop-types';
import PlatformUtils from 'Utils/platformUtils';
import { useAmp } from 'next/amp';

import Lspan from './localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { READ_MORE_BOX_MAX_HEIGHT } from 'Constants/constants';

const ReadMoreBox = ({ height, className, children }) => {
	const [isExpanded, setIsExpanded] = React.useState(useAmp());
	const isDesktop = PlatformUtils.isDesktop();

	return (
		<div
			className={
				isDesktop
					? 'core-read-more-container is-desktop'
					: 'core-read-more-container is-mobile'
			}
		>
			<div
				className={[
					'core-read-more-box',
					className,
					isExpanded ? 'open' : 'close',
				]
					.filter((x) => !!x)
					.join(' ')}
				style={{
					maxHeight: isExpanded
						? READ_MORE_BOX_MAX_HEIGHT
						: `${height}px`,
				}}
			>
				{children}
			</div>
			{!isExpanded ? (
				<div
					className='core-read-more-text'
					onClick={() => {
						setIsExpanded(!isExpanded);
					}}
					style={{
						top: `calc(${height}px + (${height}px - (100% - 20px)) * 20)`,
					}}
				>
					<Lspan>{strings.PPRM_READ_MORE}</Lspan>
				</div>
			) : null}
		</div>
	);
};

ReadMoreBox.propTypes = {
	height: PropTypes.number.isRequired, // height in px
	className: PropTypes.string,
	children: PropTypes.node.isRequired,
};

export default ReadMoreBox;
