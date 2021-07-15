/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Assets */
import { ChevronDownSvg } from 'Assets/svg/desktop/chevronDown';

/* Components */
import LH3 from 'Components/common/localizedTags/localizedHeading3';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const CollapsibleWrapper = styled.div`
	padding: 0;
	.collapsible-section-header {
		padding: 3.2em 0 2.4em 0;
		justify-content: space-between;
		h3.section-name {
			color: ${colors.GREY['44']};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
		svg.arrow-icon {
			width: 1.6em;
			height: 1.6em;
			fill: none !important;
		}
	}
`;

interface Props {
	initiallyClosed: boolean;
	className: string;
	sectionName: string;
	children: any;
}

const CollapsibleSection = (props: Props) => {
	const { initiallyClosed, className, children, sectionName } = props;
	const [isCollapsed, setIsCollapsed] = React.useState(initiallyClosed);
	const onHeaderClick = () => {
		setIsCollapsed(isCollapsed => !isCollapsed);
	};
	const collapsibleSectionClass = classNames({
		'collapsible-section': true,
		[className]: !!className,
		collapsed: isCollapsed,
	});
	return (
		<CollapsibleWrapper className={collapsibleSectionClass}>
			<div className='collapsible-section-header' onClick={onHeaderClick}>
				<LH3 className='section-name'>{sectionName}</LH3>
				<ChevronDownSvg className={'arrow-icon'} />
			</div>
			<div className='collapsible-section-content'>{children}</div>
		</CollapsibleWrapper>
	);
};

CollapsibleSection.propTypes = {
	className: PropTypes.string,
	sectionName: PropTypes.string,
	children: PropTypes.node,
	initiallyClosed: PropTypes.bool,
};

CollapsibleSection.defaultProps = {
	initiallyClosed: false,
};

export default CollapsibleSection;
